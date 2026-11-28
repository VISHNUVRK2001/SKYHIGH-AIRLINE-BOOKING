import { motion } from 'framer-motion';
import { Plane } from 'lucide-react';

const AirplaneLoader = ({ message = "Loading...", fullScreen = true }) => {
    const containerClasses = fullScreen
        ? "fixed inset-0 z-50 bg-[#1a1a1e]/95 backdrop-blur-sm flex flex-col items-center justify-center p-8"
        : "flex flex-col items-center justify-center p-8 w-full h-full min-h-[300px]";

    return (
        <div className={containerClasses}>
            <motion.div
                animate={{
                    x: [0, 100, 0],
                    y: [0, -20, 0],
                    rotate: [0, 10, 0]
                }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="mb-8"
            >
                <Plane className="h-24 w-24 text-blue-500 fill-current" />
            </motion.div>

            <motion.div
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ duration: 2.5, repeat: Infinity }}
                className="h-1 bg-blue-500/30 rounded-full w-64 overflow-hidden mb-6"
            >
                <div className="h-full bg-blue-500 w-full origin-left"></div>
            </motion.div>

            <motion.h3
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="text-2xl font-bold text-white mb-2 text-center"
            >
                {message}
            </motion.h3>

            <p className="text-gray-400 text-center text-sm">Please wait...</p>
        </div>
    );
};

export default AirplaneLoader;
