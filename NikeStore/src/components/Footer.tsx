const Footer = () => {
  return (
    <footer className="bg-white border-t border-lime-200 px-4 sm:px-8 py-3 sm:py-4 shadow-inner">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-gray-900 text-lg font-extrabold italic tracking-tight">
          Nike Styles
        </p>
        <div className="flex gap-6 text-sm text-gray-500">
          <span className="hover:text-lime-600 font-medium cursor-pointer transition-colors">About</span>
          <span className="hover:text-lime-600 font-medium cursor-pointer transition-colors">Support</span>
          <span className="hover:text-lime-600 font-medium cursor-pointer transition-colors">Shipping</span>
        </div>
      </div>
      <div className="mt-6 pt-4 text-center">
        <p className="text-lg text-gray-900">
          © 2026 Nike Styles. All rights reserved.
        </p>
      </div>
    </footer>
  )
}

export default Footer