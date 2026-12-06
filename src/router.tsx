import { createBrowserRouter, Navigate } from 'react-router-dom'
import RootLayout from '@/routes/RootLayout'
import NotFound from '@/routes/NotFound'
import ProductList from '@/routes/list/ProductList'
import { productListLoader } from '@/routes/list/loader'

export const router = createBrowserRouter([
  {
    path: '/',
    Component: RootLayout,
    children: [
      // Product list is the default page.
      { index: true, element: <Navigate to="/products" replace /> },
      { path: 'products', loader: productListLoader, Component: ProductList },
      { path: '*', Component: NotFound },
    ],
  },
])
