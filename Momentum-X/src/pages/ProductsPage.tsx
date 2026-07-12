import { lazy, Suspense } from 'react'
import { useParams } from 'react-router-dom'
import { sampleProducts } from '../data/products'

const ShoeViewer3D = lazy(() => import('../components/ShoeViewer3D'))


const ProductPage = () => {
  const { id } = useParams()

  const product = sampleProducts.find((p) => p.id == id
  )
  if (!product) {
    return <div className="p-8 text-gray-900">Product not found.</div>
  }
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">{product.name}</h1>
      <h1 className="text-green-600 border-2 border-green-800 p-2 h-12 w-20 text-center rounded-2xl font-semibold text-lg mb-4">${product.price}</h1>
      <div className="w-full h-120 bg-gray-100 rounded-2xl">

        <Suspense fallback={<div className="w-full h-full flex items-center justify-center text-gray-400">
          Loading 3D model...</div>
        }>
          <ShoeViewer3D modelPath={product.modelPath} modelScale={product.modelScale} fallbackImage={product.image} />
        </Suspense>
        
      </div>
      
    </div>
  )
}

export default ProductPage