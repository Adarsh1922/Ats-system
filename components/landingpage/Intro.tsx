import Image from 'next/image'
import { FaChevronRight } from 'react-icons/fa'

const Intro = () => {
    return (
        <div className="relative w-full h-full bg-[#FFFEFF] mt-[84px]">
            <div className='absolute bottom-0'>
                <img
                    src="/images/form.jpg"
                    alt="Background"
                    className="w-[40%] h-[40%] object-cover"
                />
            </div>
            <div className='absolute bottom-0 right-0 pd-4'>
                <Image
                    src="/images/magnifying.jpg"
                    alt="Background"
                    height={400}
                    width={400}
                    className="object-cover mr-16"
                />
            </div>
            <div className="absolute inset-0 flex flex-col lg:space-y-14 space-y-6 items-center justify-center bg-opacity-50 pb-44">
                <h1 className="pt-12 bg-gradient-to-r from-blue-600 to-cyan-400 inline-block text-transparent bg-clip-text text-5xl lg:text-7xl font-bold text-center w-[80vw]">
                    Overcoming the limitations of traditional ATS softwares.
                </h1>
                <p className="text-black text-center w-[80vw] lg:w-[36vw] lg:text-xl font-semibold pb-8">Ecosystem of interconnected tooling and infra api systems that are fast, secure and scalable across many Jobs.</p>
                <a className="flex flex-row items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-cyan-400 p-2 rounded-md mt-5 text-white transition-all duration-300 ease-in-out transform hover:scale-110 shadow-md border-transparent hover:border-blue-600 hover:shadow-[0_0_15px_5px_rgba(83,64,255,0.6)]" href='#features'>
                    <p>Get started </p>
                    <FaChevronRight />
                </a>
            </div>
        </div>
    )
}

export default Intro