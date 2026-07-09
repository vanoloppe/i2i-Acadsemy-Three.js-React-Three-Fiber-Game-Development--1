import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Group, Mesh } from 'three'
import './App.css'

type GameStatus = 'active' | 'game-over'

type Obstacle = {
  id: number
  position: [number, number, number]
  speed: number
  size: number
}

type Collectible = {
  id: number
  position: [number, number, number]
  speed: number
  size: number
}

function Scene({
  playerPosition,
  obstacles,
  collectibles,
  status,
  onCollect,
}: {
  playerPosition: number
  obstacles: Obstacle[]
  collectibles: Collectible[]
  status: GameStatus
  onCollect: (id: number) => void
}) {
  const playerRef = useRef<Mesh>(null)
  const groupRef = useRef<Group>(null)

  useFrame(({ clock }) => {
    if (playerRef.current) {
      playerRef.current.position.y = Math.sin(clock.elapsedTime * 3) * 0.1 + 0.5
    }
  })

  return (
    <>
      <color attach="background" args={['#050816']} />
      <fog attach="fog" args={['#050816', 8, 24]} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[6, 10, 4]} intensity={1.2} castShadow />
      <directionalLight position={[-6, 6, -2]} intensity={0.4} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[10, 64]} />
        <meshStandardMaterial color="#17233d" />
      </mesh>

      <group ref={groupRef}>
        <mesh position={[playerPosition, 0.6, 0]} castShadow ref={playerRef}>
          <sphereGeometry args={[0.45, 32, 32]} />
          <meshStandardMaterial color="#5eead4" emissive="#0f766e" emissiveIntensity={0.4} />
        </mesh>
      </group>

      {obstacles.map((obstacle) => (
        <mesh
          key={obstacle.id}
          position={obstacle.position as [number, number, number]}
          castShadow
        >
          <boxGeometry args={[obstacle.size, obstacle.size, obstacle.size]} />
          <meshStandardMaterial color="#fb7185" />
        </mesh>
      ))}

      {collectibles.map((collectible) => (
        <mesh
          key={collectible.id}
          position={collectible.position as [number, number, number]}
          onClick={() => onCollect(collectible.id)}
        >
          <boxGeometry args={[collectible.size, collectible.size, collectible.size]} />
          <meshStandardMaterial color="#facc15" emissive="#a16207" emissiveIntensity={0.4} />
        </mesh>
      ))}

      {status === 'game-over' && (
        <mesh position={[0, 1.2, 0]}>
          <boxGeometry args={[3.2, 1.2, 0.2]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
      )}
    </>
  )
}

function App() {
  const [playerPosition, setPlayerPosition] = useState(0)
  const [obstacles, setObstacles] = useState<Obstacle[]>([])
  const [collectibles, setCollectibles] = useState<Collectible[]>([])
  const [score, setScore] = useState(0)
  const [status, setStatus] = useState<GameStatus>('active')
  const keys = useRef({ left: false, right: false })
  const obstacleId = useRef(0)
  const collectibleId = useRef(0)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') {
        keys.current.left = true
      }
      if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
        keys.current.right = true
      }
      if (event.key === 'Enter' && status === 'game-over') {
        setStatus('active')
        setScore(0)
        setPlayerPosition(0)
        setObstacles([])
        setCollectibles([])
        obstacleId.current = 0
        collectibleId.current = 0
      }
    }

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') {
        keys.current.left = false
      }
      if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
        keys.current.right = false
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [status])

  useEffect(() => {
    if (status !== 'active') return

    const spawnLoop = window.setInterval(() => {
      const nextObstacle: Obstacle = {
        id: obstacleId.current++,
        position: [Math.random() * 8 - 4, 0.8, -2],
        speed: 0.03 + Math.random() * 0.03,
        size: 0.45 + Math.random() * 0.2,
      }
      const nextCollectible: Collectible = {
        id: collectibleId.current++,
        position: [Math.random() * 8 - 4, 0.8, -2],
        speed: 0.02 + Math.random() * 0.015,
        size: 0.28 + Math.random() * 0.1,
      }
      setObstacles((prev) => [...prev, nextObstacle])
      setCollectibles((prev) => [...prev, nextCollectible])
    }, 900)

    return () => window.clearInterval(spawnLoop)
  }, [status])

  useEffect(() => {
    if (status !== 'active') return

    const frame = window.setInterval(() => {
      setPlayerPosition((prev) => {
        let next = prev
        if (keys.current.left) next -= 0.16
        if (keys.current.right) next += 0.16
        return Math.max(-4.2, Math.min(4.2, next))
      })

      setObstacles((prev) => {
        const updated = prev
          .map((obstacle) => ({ ...obstacle, position: [obstacle.position[0], obstacle.position[1], obstacle.position[2] + obstacle.speed] as [number, number, number] }))
          .filter((obstacle) => obstacle.position[2] < 8)

        const hit = updated.some((obstacle) => {
          const distance = Math.abs(obstacle.position[0] - playerPosition)
          return distance < 0.8 && obstacle.position[2] > 1 && obstacle.position[2] < 2.2
        })

        if (hit) {
          setStatus('game-over')
        }

        return updated
      })

      setCollectibles((prev) => {
        const updated = prev
          .map((collectible) => ({ ...collectible, position: [collectible.position[0], collectible.position[1], collectible.position[2] + collectible.speed] as [number, number, number] }))
          .filter((collectible) => collectible.position[2] < 8)

        const collected = updated.find((collectible) => {
          const distance = Math.abs(collectible.position[0] - playerPosition)
          return distance < 0.8 && collectible.position[2] > 1 && collectible.position[2] < 2.2
        })

        if (collected) {
          setScore((value) => value + 1)
          setCollectibles((items) => items.filter((item) => item.id !== collected.id))
        }

        return updated.filter((collectible) => collectible.id !== (collected?.id ?? -1))
      })
    }, 16)

    return () => window.clearInterval(frame)
  }, [playerPosition, status])

  const statusText = useMemo(() => (status === 'active' ? 'Avoid the red blocks' : 'Game Over'), [status])

  return (
    <main className="game-shell">
      <section className="hud">
        <div>
          <p className="eyebrow">Arcade Challenge</p>
          <h1>Neon Drift</h1>
        </div>
        <div className="hud-stats">
          <div className="stat-card">
            <span>Score</span>
            <strong>{score}</strong>
          </div>
          <div className="stat-card">
            <span>Status</span>
            <strong>{statusText}</strong>
          </div>
        </div>
      </section>

      <section className="canvas-wrap">
        <Canvas camera={{ position: [0, 4.8, 8], fov: 50 }} shadows>
          <Scene
            playerPosition={playerPosition}
            obstacles={obstacles}
            collectibles={collectibles}
            status={status}
            onCollect={(id) => {
              setCollectibles((items) => items.filter((item) => item.id !== id))
              setScore((value) => value + 1)
            }}
          />
        </Canvas>

        {status === 'game-over' && (
          <div className="overlay">
            <h2>Game Over</h2>
            <p>Your score: {score}</p>
            <p>Press Enter to restart</p>
          </div>
        )}
      </section>
    </main>
  )
}

export default App
