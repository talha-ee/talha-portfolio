// Generates lightweight WebP textures for the 3D scene from public/figures.
// Run once after adding figures: `npm run thumbs`
import { readdir, mkdir, stat } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const root = path.resolve('public/figures')
const outRoot = path.resolve('public/thumbs')

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...(await walk(full)))
    else if (/\.(png|jpe?g|webp)$/i.test(entry.name)) files.push(full)
  }
  return files
}

const files = await walk(root)
for (const file of files) {
  const rel = path.relative(root, file).replace(/\.(png|jpe?g|webp)$/i, '.webp')
  const out = path.join(outRoot, rel)
  await mkdir(path.dirname(out), { recursive: true })
  await sharp(file).resize({ width: 1280, height: 1280, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(out)
  const { size } = await stat(out)
  console.log(`${rel}  ${(size / 1024).toFixed(0)} KB`)
}
