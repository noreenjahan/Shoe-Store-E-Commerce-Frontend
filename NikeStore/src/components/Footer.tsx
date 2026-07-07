const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200 px-4 sm:px-8 py-8 mt-12">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-blue-600 text-lg font-extrabold italic tracking-tight">
          Nike
        </p>
        <div className="flex gap-6 text-sm text-gray-500">
          <span className="hover:text-blue-600 cursor-pointer transition-colors">About</span>
          <span className="hover:text-blue-600 cursor-pointer transition-colors">Support</span>
          <span className="hover:text-blue-600 cursor-pointer transition-colors">Shipping</span>
        </div>
      </div>
      <div className="mt-6 pt-4 text-center">
        <p className="text-xs text-gray-400">
          © 2026 Nike. All rights reserved.
        </p>
      </div>
    </footer>
  )
}

export default Footer