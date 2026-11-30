import * as THREE from "three";
import { DRACOLoader, GLTF, GLTFLoader } from "three-stdlib";
import { setCharTimeline, setAllTimeline } from "../../utils/GsapScroll";
import { decryptFile } from "./decrypt";

// Sanitized mesh names (GLTFLoader drops dots): face=Plane007, chair legs=Cube002, table legs=Plane003.
const MESH_COLORS: Record<string, string> = {
  BODYSHIRT: "#34373c",
  Ear001: "#c8906a",
  Hand: "#c8906a",
  Neck: "#c8906a",
  Pant: "#1c1916",
  Plane007: "#c8906a",
  Shoe: "#d9d9de",
  Sole: "#f2f2f2",
  Cube002: "#6b4029",
  Plane003: "#151515",
};

// The model only has a plain shirt, so the hood, collar and drawstrings are built here
// and parented to the neck-base bone so they follow the torso.
// shortcut: primitive shapes, not a sculpted garment; replace with a real hoodie mesh when the avatar is swapped.
function addHoodie(character: THREE.Object3D) {
  const bone = character.getObjectByName("spine005");
  const shirt = character.getObjectByName("BODYSHIRT") as THREE.Mesh | undefined;
  if (!bone || !shirt) return;
  character.updateMatrixWorld(true);
  const base = bone.getWorldPosition(new THREE.Vector3());
  const cloth = shirt.material as THREE.Material;
  const tipMat = new THREE.MeshStandardMaterial({ color: "#e6e8ea", roughness: 0.4 });

  const place = (mesh: THREE.Mesh, offset: [number, number, number]) => {
    mesh.position.copy(base).add(new THREE.Vector3(...offset));
    mesh.castShadow = true;
    bone.attach(mesh);
  };

  // Thick rolled collar around the back and sides of the neck, open at the front.
  const gap = 1.1;
  const collarGeo = new THREE.TorusGeometry(0.74, 0.32, 16, 48, Math.PI * 2 - gap);
  collarGeo.rotateZ(Math.PI / 2 + gap / 2);
  collarGeo.rotateX(Math.PI / 2);
  place(new THREE.Mesh(collarGeo, cloth), [0, -0.28, 0.0]);

  // Hood lying folded down on the upper back.
  const hoodGeo = new THREE.SphereGeometry(1, 32, 24);
  hoodGeo.scale(1.3, 1.0, 0.55);
  place(new THREE.Mesh(hoodGeo, cloth), [0, -0.5, -1.05]);

  // Two drawstrings with white tips hanging over the chest.
  for (const x of [-0.3, 0.3]) {
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8), cloth);
    place(string, [x, -1.05, 1.0]);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.18, 8), tipMat);
    place(tip, [x, -1.65, 1.0]);
  }
}

// Text printed on the front of the cap.
const CAP_TEXT = "MADHUR";

// Baseball cap fitted to the hair's bounding box and parented to the head bone.
// shortcut: primitive shapes; replace with a real cap mesh when the avatar is swapped.
function addCap(character: THREE.Object3D, text: string) {
  const head = character.getObjectByName("spine006");
  const hair = character.getObjectByName("hair");
  if (!head || !hair) return;
  character.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(hair);
  const c = box.getCenter(new THREE.Vector3());
  const s = box.getSize(new THREE.Vector3());
  const rx = (s.x / 2) * 1.14;
  const rz = (s.z / 2) * 1.14;
  const base = c.y + 0.45; // sit above the eyebrows
  const h = (box.max.y - base) * 1.25;
  const capMat = new THREE.MeshStandardMaterial({ color: "#1b1c1e", roughness: 0.75 });

  const add = (mesh: THREE.Mesh, x: number, y: number, z: number) => {
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    head.attach(mesh);
    return mesh;
  };

  const domeGeo = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  domeGeo.scale(rx, h, rz);
  add(new THREE.Mesh(domeGeo, capMat), c.x, base, c.z);

  const brimGeo = new THREE.CylinderGeometry(1, 1, 0.07, 40);
  brimGeo.scale(rx * 0.85, 1, rz * 0.8);
  add(new THREE.Mesh(brimGeo, capMat), c.x, base + 0.02, c.z + rz * 0.85).rotation.x = 0.12;

  // Name on the front panel, drawn to a canvas texture.
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#eceef0";
  ctx.font = "700 64px Syne, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 64);
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(rx * 1.1, rx * 0.275),
    new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, roughness: 0.6 })
  );
  add(label, c.x, base + h * 0.42, c.z + rz * 0.93).rotation.x = -0.45;
}

const setCharacter = (
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera
) => {
  const loader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath(`${import.meta.env.BASE_URL}draco/`);
  loader.setDRACOLoader(dracoLoader);

  const loadCharacter = () => {
    return new Promise<GLTF | null>(async (resolve, reject) => {
      try {
        const encryptedBlob = await decryptFile(
          `${import.meta.env.BASE_URL}models/character.enc`,
          "Character3D#@"
        );
        const blobUrl = URL.createObjectURL(new Blob([encryptedBlob]));

        let character: THREE.Object3D;
        loader.load(
          blobUrl,
          async (gltf) => {
            character = gltf.scene;
            await renderer.compileAsync(character, camera, scene);
            character.traverse((child: any) => {
              if (child.isMesh) {
                const mesh = child as THREE.Mesh;
                child.castShadow = true;
                child.receiveShadow = true;
                mesh.frustumCulled = true;
                // The bundled model ships with all-grey clothes and skin; tint them per mesh.
                const tint = MESH_COLORS[mesh.name];
                if (tint) {
                  const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
                  mat.color.set(tint);
                  mesh.material = mat;
                }
              }
            });
            addHoodie(character);
            addCap(character, CAP_TEXT);
            resolve(gltf);
            setCharTimeline(character, camera);
            setAllTimeline();
            character!.getObjectByName("footR")!.position.y = 3.36;
            character!.getObjectByName("footL")!.position.y = 3.36;
            dracoLoader.dispose();
          },
          undefined,
          (error) => {
            console.error("Error loading GLTF model:", error);
            reject(error);
          }
        );
      } catch (err) {
        reject(err);
        console.error(err);
      }
    });
  };

  return { loadCharacter };
};

export default setCharacter;
