import { Lottie } from "lottie-react";
import loaderAnimation from "../../assets/loader.json";

const SIZE_CLASSES = {
    sm: "w-14 h-14",
    md: "w-24 h-24",
    lg: "w-32 h-32",
};

const LottieLoader = ({ size = "md", text = "", className = "" }) => {
    const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

    return (
        <div className={`flex flex-col items-center justify-center ${className}`}>
            <Lottie
                src={loaderAnimation}
                loop
                autoplay
                className={sizeClass}
            />
            {text && (
                <p className="text-slate-500 font-medium text-sm mt-2">{text}</p>
            )}
        </div>
    );
};

export default LottieLoader;
