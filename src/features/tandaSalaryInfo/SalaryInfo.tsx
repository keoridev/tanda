import { FC } from "react";
import { motion } from "framer-motion";
import { professionData } from "./model/data/salaryInfoData";
import { SalaryInfoCard } from "./SalaryInfoCard.ui";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "~app/components/ui/carousel";
import { TrendingUp, BookOpen } from "lucide-react";

export const SalaryInfo: FC = () => {
  return (
    <section
      className="relative py-16 bg-gradient-to-br my-6 rounded-3xl "
      style={{
        background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
      }}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-64 h-64 bg-teal-200/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-blue-200/20 rounded-full blur-3xl"></div>
      </div>

      <div className="relative container mx-auto px-4 max-w-[1200px]">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="p-3 bg-gradient-to-r from-teal-500 to-blue-500 rounded-2xl shadow-lg"
            >
              <BookOpen className="w-8 h-8 text-white" />
            </motion.div>
          </div>

          <h2 className="text-4xl lg:text-5xl font-bold text-gray-800  mb-4">
            <span className="">Каталог направлений</span>
          </h2>

          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Исследуйте востребованные IT-профессии и их зарплатные ожидания
          </p>
        </motion.div>

        {/* Carousel with responsive container */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full pb-12 relative mx-auto max-w-[1140px] px-4"
          >
            <CarouselContent className="-ml-6">
              {professionData.map((profession, index) => (
                <CarouselItem
                  key={index}
                  className="pl-6 lg:basis-1/3 md:basis-1/2 basis-full"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="h-full py-2"
                  >
                    <SalaryInfoCard profession={profession} />
                  </motion.div>
                </CarouselItem>
              ))}
            </CarouselContent>

            {/* Navigation buttons */}
            <div className="">
              <CarouselPrevious className="absolute left-[-10px]  -translate-y-1/2 w-12 h-12 bg-white/80 backdrop-blur-sm border-2 border-teal-200 hover:border-teal-400 hover:bg-white transition-all shadow-lg" />
              <CarouselNext className="absolute right-[-10px] -translate-y-1/2 w-12 h-12 bg-white/80 backdrop-blur-sm border-2 border-teal-200 hover:border-teal-400 hover:bg-white transition-all shadow-lg" />
            </div>
          </Carousel>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <div className="text-center p-6 bg-white/60 backdrop-blur-sm rounded-2xl border border-white/50 shadow-lg">
            <TrendingUp className="w-12 h-12 text-teal-600 mx-auto mb-3" />
            <h3 className="text-2xl font-bold text-gray-800 mb-2">6</h3>
            <p className="text-gray-600">IT-направлений</p>
          </div>
          <div className="text-center p-6 bg-white/60 backdrop-blur-sm rounded-2xl border border-white/50 shadow-lg">
            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-white font-bold text-lg">₸</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">120k+</h3>
            <p className="text-gray-600">Средняя зарплата</p>
          </div>
          <div className="text-center p-6 bg-white/60 backdrop-blur-sm rounded-2xl border border-white/50 shadow-lg">
            <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-white font-bold text-lg">%</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">95%</h3>
            <p className="text-gray-600">Трудоустройство</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
