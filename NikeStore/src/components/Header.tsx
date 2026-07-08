import { Link } from "react-router-dom"

const Header = () => {
  return (
    <header className="flex items-center justify-between px-4 sm:px-8 py-7 bg-white border-b border-lime-300  shadow-2xl ">
      <Link to="/" className="text-lime-500 text-3xl sm:text-3xl font-extrabold tracking-tight italic">Nike</Link>
      <nav className="flex items-center gap-4 sm:gap-8">
        <Link to="/" className="text-gray-700 hover:text-lime-500 text-2xl font-medium transition-colors hover:underline active:scale-95">Home</Link>
        <Link to="/products" className="text-gray-700 hover:text-lime-500 text-2xl font-medium transition-colors hover:underline active:scale-95">Products</Link>
        <Link to="/cart" className="text-gray-700 hover:text-lime-500 text-2xl font-medium transition-colors hover:underline active:scale-95">Cart</Link>
      </nav>
    </header>
  )
}

export default Header

