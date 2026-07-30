<<<<<<< HEAD
"use client";
import React, { Suspense } from 'react'
=======
"use client"; 
import React from 'react'
>>>>>>> 2b82d4d (push)
import Navbar from '../../components/components/Navbar'

import CartPage from './components/CartPage'
import Footer from '../../components/components/Footer'

function page() {
  return (
    <div>
      <Navbar/>
<<<<<<< HEAD
      <Suspense fallback={<div className="p-10 text-center">Loading cart...</div>}>
        <CartPage/>
      </Suspense>
      {/* <Footer/> */}
=======
      <CartPage/>
      <Footer/>
>>>>>>> 2b82d4d (push)
    </div>
  )
}

export default page
