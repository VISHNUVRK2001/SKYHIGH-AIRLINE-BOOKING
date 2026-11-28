import { ArrowLeft } from 'lucide-react';

const BackToPortfolio = () => {
    return (
        <a
            href="https://www.vishnurk.online/#work"
            aria-label="Back to Portfolio"
            className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 inline-flex items-center space-x-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full bg-[#161822]/90 hover:bg-[#1f2333] text-white text-xs sm:text-sm font-semibold border border-white/15 hover:border-blue-500/40 shadow-xl shadow-black/50 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 group"
        >
            <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-400 group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to Portfolio</span>
        </a>
    );
};

export default BackToPortfolio;
