import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const OUT_DIR = "blender/assets";
const RESOLUTION = "2k";
const HEADERS = { "User-Agent": "generic-client/1.0" };

const MODELS = [
  "book_encyclopedia_set_01",
  "drawer_cabinet",
  "flower_gazania",
  "modern_wooden_cabinet",
  "side_table_01",
  "standing_picture_frame_01",
  "throw_pillows_01",
  "wooden_bowl_01",
];

const md5 = (data) => createHash("md5").update(data).digest("hex");

async function listFiles(id) {
  const response = await fetch(`https://api.polyhaven.com/files/${id}`, { headers: HEADERS });
  if (!response.ok) throw new Error(`${id}: ${response.status}`);
  return response.json();
}

async function download(file, target) {
  const saved = await readFile(target).catch(() => null);
  if (saved && md5(saved) === file.md5) return;

  const response = await fetch(file.url, { headers: HEADERS });
  if (!response.ok) throw new Error(`${file.url}: ${response.status}`);
  const data = Buffer.from(await response.arrayBuffer());
  if (md5(data) !== file.md5) throw new Error(`${file.url}: wrong checksum`);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, data);
}

for (const id of MODELS) {
  const { gltf } = (await listFiles(id)).gltf[RESOLUTION];
  const files = { [`${id}.gltf`]: gltf, ...gltf.include };
  await Promise.all(
    Object.entries(files).map(([name, file]) => download(file, path.join(OUT_DIR, id, name))),
  );
  console.log(id);
}
