# Development Setup - Wear & Ward 3D E-commerce

## 🚀 Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Open in browser:**
   - http://localhost:3000 (or next available port)

## 🎯 3D Models Setup

### Current Status
- ✅ **Placeholder model created**: A simple cube GLB file is provided for development
- ⚠️ **Production models needed**: Replace with actual product 3D models

### Adding Real 3D Models

1. **Prepare your 3D models:**
   - Format: GLB (GLTF Binary) with Draco compression
   - File size: < 2MB per model
   - Polygon count: < 10,000 triangles
   - Textures: 1024x1024 max, WebP/JPEG format

2. **Required files:**
   ```
   public/models/
   ├── hero-tshirt.glb          # Landing page hero model
   ├── classic-tee-sand.glb     # Product models (one per variant)
   ├── classic-tee-moss.glb
   └── classic-tee-carbon.glb
   ```

3. **Model optimization checklist:**
   - ✅ Draco compression enabled (60-80% size reduction)
   - ✅ Merged duplicate vertices
   - ✅ Removed hidden faces
   - ✅ PBR materials (Base Color, Metallic, Roughness, Normal)
   - ✅ Texture atlasing where possible

4. **Validation:**
   ```bash
   # Install gltf-validator (optional)
   npm install -g gltf-validator
   
   # Validate your GLB files
   gltf_validator public/models/hero-tshirt.glb
   ```

### Creating Placeholder Models

If you need to create more placeholder models:

```bash
node scripts/create-placeholder-model.js
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- --testPathPattern=Hero3D
```

## 🔧 Troubleshooting

### 3D Model Issues

**Problem**: "Could not load /models/hero-tshirt.glb: 404 Not Found"
- **Solution**: Ensure the GLB file exists in `public/models/`
- **Fallback**: The component will automatically show a static image

**Problem**: 3D model loads but appears broken
- **Check**: File is valid GLB format
- **Check**: Model has proper materials and textures
- **Tool**: Use gltf-validator to check file integrity

**Problem**: Poor 3D performance
- **Check**: Polygon count < 10,000
- **Check**: Texture resolution ≤ 1024x1024
- **Check**: Draco compression is enabled

### Development Server Issues

**Problem**: Port 3000 in use
- **Solution**: Next.js will automatically use next available port (3001, 3002, etc.)

**Problem**: Changes not reflecting
- **Solution**: Restart development server
- **Solution**: Clear browser cache (Ctrl+Shift+R)

## 📁 Project Structure

```
wear-and-ward/
├── app/                     # Next.js 14 App Router pages
├── components/              # React components
│   ├── 3d/                 # 3D-related components
│   ├── cart/               # Shopping cart components
│   ├── product/            # Product display components
│   └── ui/                 # UI utility components
├── hooks/                   # Custom React hooks
├── lib/                     # Utility functions and configurations
├── public/                  # Static assets
│   ├── images/             # Images and SVGs
│   └── models/             # 3D model files (GLB)
├── stores/                  # Zustand state management
├── types/                   # TypeScript type definitions
└── scripts/                # Build and utility scripts
```

## 🎨 Styling

- **Framework**: Tailwind CSS
- **Fonts**: Inter (sans-serif), Playfair Display (serif)
- **Colors**: 
  - Primary: `#0f2f23` (dark green)
  - Secondary: `#d8c3a5` (beige/sand)
  - Accent: `#1c1c1c` (charcoal)

## 🚀 Deployment

1. **Build for production:**
   ```bash
   npm run build
   ```

2. **Test production build:**
   ```bash
   npm start
   ```

3. **Deploy to Vercel:**
   ```bash
   npx vercel
   ```

## 📚 Key Technologies

- **Framework**: Next.js 14 (App Router)
- **3D Rendering**: React Three Fiber + Three.js
- **State Management**: Zustand
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Type Safety**: TypeScript

---

**Need help?** Check the component documentation in each file or refer to the design document in `.kiro/specs/wear-and-ward-3d-ecommerce/design.md`.