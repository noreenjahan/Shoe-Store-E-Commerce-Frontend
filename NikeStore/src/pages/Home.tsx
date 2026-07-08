import { ArrowRight } from "lucide-react";
import shoe from "../assets/shoe.png";

const Hero = () => {
  return (
    <section className="relative overflow-hidden bg-white">
      <div className="mx-auto max-w-8xl px-5 sm:px-8 lg:px-10 py-12 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-12">
          {/* Left Content */}
          <div className="relative text-center lg:text-left">
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-black leading-tight lg:leading-none tracking-tight text-black">
              Designed for Every
              <br />
              <span className="text-lime-400">Step</span>
              <br />
              You Take.
            </h1>

            <div className="w-40 sm:w-52 lg:w-64 h-0.5 bg-lime-400 mt-6 lg:mt-8 mx-auto lg:mx-0"></div>

            <p className="mt-6 lg:mt-8 text-gray-500 text-base sm:text-lg leading-7 lg:leading-8 max-w-md mx-auto lg:mx-0">
              We craft products that speak for themselves. Built with years of
              experience, precision and premium quality.
            </p>

            <button className="mt-8 lg:mt-10 flex items-center gap-3 rounded-full bg-lime-400 px-6 sm:px-8 py-3 lg:py-4 text-white text-lg sm:text-xl lg:text-2xl hover:bg-gray-900 transition mx-auto lg:mx-0">
              Order Now
              <ArrowRight size={20} />
            </button>
          </div>

          {/* Right Content */}
          <div className="relative flex justify-center items-center mt-10 lg:mt-0">
            {/* Dashed Circle */}
            <div className="absolute w-[280px] h-[280px] sm:w-[420px] sm:h-[420px] md:w-[520px] md:h-[520px] lg:w-[650px] lg:h-[650px] rounded-full border border-dashed border-lime-500">
              <div className="absolute top-1/2 -left-3 lg:-left-4 -translate-y-1/2 w-6 h-6 lg:w-8 lg:h-8 rounded-full border border-lime-400 bg-white"></div>
            </div>

            {/* Shadow */}
            <div className="absolute w-[180px] h-[180px] sm:w-[260px] sm:h-[260px] md:w-[320px] md:h-[320px] lg:w-[380px] lg:h-[380px] rounded-full bg-black/10 blur-3xl"></div>

            {/* Shoe */}
            <img
              src={shoe}
              alt="Running Shoe"
              className="relative z-10  w-[260px] sm:w-[360px] md:w-[450px] lg:w-[600px] -rotate-12 drop-shadow-2xl"
            />

            {/* Bottom Left Info */}
            <div className="absolute bottom-2 sm:bottom-6 lg:bottom-12 left-0 flex items-center gap-3 lg:gap-4">
              <div className="h-10 lg:h-14 w-1 rounded-full bg-lime-400"></div>

              <div>
                <p className="text-sm sm:text-base text-black">
                  Toe Comfort
                </p>

                <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-lime-400">
                  Fast Running
                </h3>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;