"use client"

import { useState, useEffect } from "react"
import medusa from "@/lib/medusa"

interface Product {
  id: string
  title: string
  description: string
  thumbnail?: string
  price?: {
    amount: number
    currency_code: string
  }
  vendor?: {
    id: string
    name: string
  }
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [vendorName, setVendorName] = useState("")

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const { products } = await medusa.client.products.list()
      setProducts(products as Product[])
    } catch (error) {
      console.error("Error fetching products:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddProduct = async () => {
    if (!vendorName.trim()) {
      alert("Ingresa el nombre de tu tienda")
      return
    }
    // Placeholder - integrate with Medusa API
    alert(`Tienda: ${vendorName}\nFuncionalidad de agregar productos próximamente`)
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Marketplace NeuralFlow
          </h1>
          <p className="mt-2 text-gray-600">
            Tu marketplace multi-vendedor
          </p>
        </div>
      </header>

      {/* Vendor Registration */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Registra tu tienda</h2>
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Nombre de tu tienda"
              value={vendorName}
              onChange={(e) => setVendorName(e.target.value)}
              className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <button
              onClick={handleAddProduct}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Registrar Tienda
            </button>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold mb-6">Productos</h2>
        {loading ? (
          <p className="text-gray-500">Cargando productos...</p>
        ) : products.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-500">No hay productos aún.</p>
            <p className="text-gray-400 mt-2">¡Sé el primero en agregar uno!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden">
                <div className="aspect-square bg-gray-200">
                  {product.thumbnail ? (
                    <img
                      src={product.thumbnail}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      Sin imagen
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-lg truncate">{product.title}</h3>
                  <p className="text-gray-500 text-sm mt-1 line-clamp-2">
                    {product.description || "Sin descripción"}
                  </p>
                  {product.price && (
                    <p className="text-green-600 font-bold mt-2">
                      {new Intl.NumberFormat("es-ES", {
                        style: "currency",
                        currency: product.price.currency_code.toUpperCase(),
                      }).format(product.price.amount / 100)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
