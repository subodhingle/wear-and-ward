/**
 * Creates a simple placeholder GLB model for development
 * This creates a basic cube that can be used until real 3D models are available
 */

const fs = require('fs');
const path = require('path');

// Minimal GLB file structure for a simple cube
// This is a basic GLB file with a single cube mesh
const createMinimalGLB = () => {
  // GLB header (12 bytes)
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546C67, 0); // magic: "glTF"
  header.writeUInt32LE(2, 4); // version: 2
  header.writeUInt32LE(0, 8); // length (will be updated)

  // JSON chunk
  const gltfJson = {
    asset: { version: "2.0" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{
      primitives: [{
        attributes: { POSITION: 0 },
        indices: 1
      }]
    }],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126, // FLOAT
        count: 8,
        type: "VEC3",
        max: [1, 1, 1],
        min: [-1, -1, -1]
      },
      {
        bufferView: 1,
        componentType: 5123, // UNSIGNED_SHORT
        count: 36,
        type: "SCALAR"
      }
    ],
    bufferViews: [
      {
        buffer: 0,
        byteOffset: 0,
        byteLength: 96 // 8 vertices * 3 components * 4 bytes
      },
      {
        buffer: 0,
        byteOffset: 96,
        byteLength: 72 // 36 indices * 2 bytes
      }
    ],
    buffers: [{ byteLength: 168 }]
  };

  const jsonString = JSON.stringify(gltfJson);
  const jsonBuffer = Buffer.from(jsonString);
  const jsonPadding = (4 - (jsonBuffer.length % 4)) % 4;
  const paddedJsonBuffer = Buffer.concat([jsonBuffer, Buffer.alloc(jsonPadding, 0x20)]);

  // JSON chunk header (8 bytes)
  const jsonChunkHeader = Buffer.alloc(8);
  jsonChunkHeader.writeUInt32LE(paddedJsonBuffer.length, 0); // chunk length
  jsonChunkHeader.writeUInt32LE(0x4E4F534A, 4); // chunk type: "JSON"

  // Binary data (cube vertices and indices)
  const vertices = new Float32Array([
    -1, -1, -1,  1, -1, -1,  1,  1, -1, -1,  1, -1, // front face
    -1, -1,  1,  1, -1,  1,  1,  1,  1, -1,  1,  1  // back face
  ]);

  const indices = new Uint16Array([
    0, 1, 2, 0, 2, 3, // front
    4, 6, 5, 4, 7, 6, // back
    4, 5, 1, 4, 1, 0, // bottom
    3, 2, 6, 3, 6, 7, // top
    4, 0, 3, 4, 3, 7, // left
    1, 5, 6, 1, 6, 2  // right
  ]);

  const vertexBuffer = Buffer.from(vertices.buffer);
  const indexBuffer = Buffer.from(indices.buffer);
  const binaryData = Buffer.concat([vertexBuffer, indexBuffer]);
  const binaryPadding = (4 - (binaryData.length % 4)) % 4;
  const paddedBinaryData = Buffer.concat([binaryData, Buffer.alloc(binaryPadding, 0)]);

  // Binary chunk header (8 bytes)
  const binaryChunkHeader = Buffer.alloc(8);
  binaryChunkHeader.writeUInt32LE(paddedBinaryData.length, 0); // chunk length
  binaryChunkHeader.writeUInt32LE(0x004E4942, 4); // chunk type: "BIN\0"

  // Combine all parts
  const totalLength = 12 + 8 + paddedJsonBuffer.length + 8 + paddedBinaryData.length;
  header.writeUInt32LE(totalLength, 8); // update total length

  const glbBuffer = Buffer.concat([
    header,
    jsonChunkHeader,
    paddedJsonBuffer,
    binaryChunkHeader,
    paddedBinaryData
  ]);

  return glbBuffer;
};

// Create the placeholder model
const glbData = createMinimalGLB();
const outputPath = path.join(__dirname, '..', 'public', 'models', 'hero-tshirt.glb');

// Ensure directory exists
const dir = path.dirname(outputPath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

// Write the GLB file
fs.writeFileSync(outputPath, glbData);

console.log(`✅ Created placeholder GLB model: ${outputPath}`);
console.log(`📦 File size: ${(glbData.length / 1024).toFixed(2)} KB`);
console.log('🔄 This is a temporary placeholder. Replace with actual 3D models for production.');