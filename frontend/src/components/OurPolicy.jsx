import React from 'react'
import { assets } from '../assets/assets'

const OurPolicy = () => {
  return (
    <div className='flex flex-col sm:flex-row justify-around gap-12 text-center py-20 text-xs sm:text-sm md:text-base text-gray-700'>
      <div>
        <img className='w-12 m-auto mb-5' src={assets.exchange_icon} alt="" />
        <p className=' font-semibold'>Easy Exchange Policy</p>
        <p className='text-gray-400'>We offer a hassle-free exchange policy</p>
      </div>

      <div>
        <img className='w-12 m-auto mb-5' src={assets.return_icon} alt="" />
        <p className=' font-semibold'>5 Day Return Policy</p>
        <p className='text-gray-400'>We provide 5-day return policy</p>
      </div>

      <div>
        <img className='w-12 m-auto mb-5' src={assets.support_icon} alt="" />
        <p className=' font-semibold'>Best Customer Support</p>
        <p className='text-gray-400'>We provide 24/7 customer support</p>
      </div>
    </div>
  )
}

export default OurPolicy
