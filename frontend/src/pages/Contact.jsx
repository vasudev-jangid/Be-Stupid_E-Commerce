import React from 'react'
import Title from '../components/Title'

const Contact = () => {
  return (
    <div>
      <div className=" max-w-[1310px] mx-auto text-2xl text-center pt-8 border-t border-t-gray-200">
        <Title text1={"CONTACT"} text2={"US"} />
      </div>
      <div className="my-10 flex flexx-col md:flex-row gap-16">
        {/* <img className="w-full md:max-w-[450px]" src="" alt="" /> */}
        <div className="flex flex-col justify-center gap-6 md:w-2/4 text-gray-600">
          <p></p>
          <p></p>
        </div>
      </div>
    </div>
  )
}

export default Contact
