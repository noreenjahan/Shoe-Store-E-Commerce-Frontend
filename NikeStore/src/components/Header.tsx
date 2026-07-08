import { Link } from "react-router-dom"

const Header = () => {
  return (
    <header className="flex items-center justify-between px-4 sm:px-8 py-7 bg-white border-b border-green-200 shadow-lg ">
      <Link to="/" className="text-blue-600 text-xl sm:text-2xl font-extrabold tracking-tight italic">Nike</Link>
      <nav className="flex items-center gap-4 sm:gap-8">
        <Link to="/" className="text-gray-700 hover:text-blue-600 text-lg font-medium transition-colors hover:underline active:scale-95">Home</Link>
        <Link to="/products" className="text-gray-700 hover:text-blue-600 text-lg font-medium transition-colors hover:underline active:scale-95">Products</Link>
        <Link to="/cart" className="text-gray-700 hover:text-blue-600 text-lg font-medium transition-colors hover:underline active:scale-95">Cart</Link>
      </nav>
    </header>
  )
}

export default Header

