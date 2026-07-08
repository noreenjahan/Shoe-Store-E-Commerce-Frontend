import { useGLTF, Center } from '@react-three/drei'

interface ShoeModelProps {
  modelPath: string
  modelScale: number
}

const ShoeModel = ({ modelPath, modelScale }: ShoeModelProps) => {
  const { scene } = useGLTF(modelPath)
  return (
    <Center>
      <primitive object={scene} scale={modelScale} />
      
    </Center>
  )
}

export default ShoeModel