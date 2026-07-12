import { sampleProducts } from "../data/products"
import ProductCard from "./ProductCard"

const ProductCatalog = () => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-4 sm:p-8">
          {sampleProducts.map((product)=>{
            return <ProductCard key={product.id} product={product}/>
          })}
        </div>
    )

}
export default ProductCatalog