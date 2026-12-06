import { Navigate, createBrowserRouter, type RouteObject } from 'react-router-dom'
import RootLayout from '@/routes/RootLayout'
import NotFound from '@/routes/NotFound'
import AppLoading from '@/routes/AppLoading'
import ProductList from '@/routes/list/ProductList'
import { productListLoader, productListShouldRevalidate } from '@/routes/list/loader'
import ProductDetail from '@/routes/detail/ProductDetail'
import { productDetailLoader } from '@/routes/detail/loader'
import CartPage from '@/routes/cart/CartPage'

/** Route table, shared by the browser router and the route tests. */
export const routes: RouteObject[] = [
  {
    path: '/',
    Component: RootLayout,
    HydrateFallback: AppLoading,
    children: [
      // Product list is the default page.
      { index: true, element: <Navigate to="/products" replace /> },
      {
        path: 'products',
        loader: productListLoader,
        shouldRevalidate: productListShouldRevalidate,
        Component: ProductList,
      },
      { path: 'products/:productId', loader: productDetailLoader, Component: ProductDetail },
      { path: 'cart', Component: CartPage },
      { path: '*', Component: NotFound },
    ],
  },
]

export const router = createBrowserRouter(routes)
