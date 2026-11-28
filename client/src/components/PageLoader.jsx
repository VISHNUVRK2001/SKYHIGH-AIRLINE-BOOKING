import { motion } from 'framer-motion';
import { Plane } from 'lucide-react';

const PageLoader = () => {
    return (
        <div className="fixed inset-0 z-[9999] bg-[#09090b] flex flex-col items-center justify-center">
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    rotate: [0, 0, 360],
                    borderRadius: ["20%", "50%", "20%"]
                }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="relative h-24 w-24 mb-8"
            >
                <div className="absolute inset-0 border-4 border-blue-500/30 rounded-full"></div>
                <div className="absolute inset-0 border-t-4 border-blue-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <Plane className="h-10 w-10 text-blue-500 transform -rotate-45" />
                </div>
            </motion.div>
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse" }}
                className="text-blue-400 font-medium tracking-widest uppercase text-sm"
            >
                Preparing for takeoff...
            </motion.p>
        </div>
    );
};

export default PageLoader;
