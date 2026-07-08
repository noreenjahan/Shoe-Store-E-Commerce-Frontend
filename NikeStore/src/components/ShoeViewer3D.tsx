import { Suspense, useEffect , useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useInView } from "react-intersection-observer";
import { isWebGLAvailable } from "../utils/checkWebGL";
import ShoeModel from "./ShoeModel";

interface ShoeView3DProps {
    modelPath: string
    modelScale: number
    fallbackImage: string;
}

const ShoeViewer3D = ({ modelPath, modelScale, fallbackImage }: ShoeView3DProps) => {
    const { ref, inView } = useInView({
        threshold: 0.1,
    })
    const [webglSupported, setWebglSupported] = useState(true);

    useEffect(() => {
        setWebglSupported(isWebGLAvailable());
    }, [])

    if (!webglSupported) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-gray-100">
                <img src={fallbackImage} alt="Product preview" className="max-h-full object-contain" />
            </div>
        );
    }
    return (
        <div ref={ref} className="w-full h-full">
            {inView ? (
                <Canvas camera={{ position: [4, 3, 4] }}>
                    <ambientLight intensity={0.9} />
                    <directionalLight position={[6, 6, 6]} intensity={1} />
                    <Suspense fallback={null}>
                        <ShoeModel modelPath={modelPath} modelScale={modelScale} />
                    </Suspense>
                    <OrbitControls minDistance={1} maxDistance={10} />
                </Canvas>
            ) :
                (
                    <div className="w-full h-full bg-gray-200 animate-pulse" />
                )
            }

        </div>
    )
}
export default ShoeViewer3D