import { Route, Routes } from "react-router-dom"
import Home from "./pages/Home"
import Cart from "./pages/Cart"
import Products from "./pages/Products"
import ProductPage from "./pages/ProductsPage"
import Header from "./components/Header"
import Footer from "./components/Footer"
import MergeDemo from './pages/MergeDemo'

const App = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/products" element={<Products/>} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/merge-demo" element={<MergeDemo />} />
        </Routes>
      </main>

      <Footer />
    </div>
  )
}

export default App
