import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useParams } from 'react-router-dom'
import ShoeModel from '../components/ShoeModel'
import { sampleProducts } from '../data/products'

const ProductPage = () => {
  const {id} =useParams()

  const product = sampleProducts.find((p)=> p.id == id
  )
  if(!product){
    return <div className="p-8 text-gray-900"><h1>Product not found.</h1></div>
  }
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">{product.name}</h1>
      <h1 className="text-green-600 font-semibold text-lg mb-4">${product.price}</h1>


      <div className="w-full h-120 bg-gray-100 rounded-2xl">
        <Canvas camera={{ position: [3, 2, 3] }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 5, 5]} intensity={1} />

          <Suspense fallback={null}>
            <ShoeModel modelPath={product.modelPath} modelScale={product.modelScale} />
          </Suspense>

          <OrbitControls minDistance={1} maxDistance={10} />
        </Canvas>
      </div>
    </div>
  )
}

export default ProductPage