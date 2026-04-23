# 3D Models Directory

This directory should contain the 3D model files for the Wear & Ward website.

## Required Files

### Hero Section
- **File**: `hero-tshirt.glb`
- **Format**: GLB (GLTF Binary) with Draco compression
- **Size**: < 2MB
- **Polygon count**: < 10,000 triangles
- **Textures**: 1024x1024 max, WebP or JPEG format
- **Usage**: Landing page hero 3D viewer

### Product Detail Pages
- **Files**: One GLB file per product (e.g., `classic-tee-sand.glb`)
- **Same requirements as hero model**

## Model Preparation Checklist

1. **Geometry**:
   - Polygon count < 10,000 triangles
   - Remove hidden faces
   - Merge duplicate vertices
   - Apply Draco compression (60-80% reduction)

2. **Textures**:
   - Resolution: 1024x1024 max (512x512 for mobile)
   - Format: WebP or JPEG (not PNG)
   - Compression: 80% quality JPEG
   - Use texture atlasing where possible

3. **Materials**:
   - Use PBR workflow (Base Color, Metallic, Roughness, Normal)
   - Limit to 1-2 materials per model
   - Avoid transparency where possible

4. **Export**:
   - Export as GLB with Draco compression enabled
   - Validate with gltf-validator
   - Test file size (target < 2MB desktop, < 1MB mobile)

## Current Status

✅ **Placeholder model available**: `hero-tshirt.glb` (simple cube for development)
⚠️ **Production models needed**: Replace placeholder with actual product 3D models

The landing page currently uses a placeholder GLB model. The Hero3D component will gracefully fall back to static images if models are unavailable.
