# i2i-Acadsemy-Three.js-React-Three-Fiber-Game-Development--1

# Theoretical Knowledge

1. What is WebGL, and how do high-level libraries like Three.js or React Three Fiber simplify 3D graphics development?
WebGL is a low-level JavaScript API that enables the rendering of 3D graphics directly in the browser using the GPU, without requiring any external plugins. High-level libraries like Three.js and React Three Fiber simplify this process by wrapping complex mathematical calculations, shaders, and camera management into ready-to-use functions and components, allowing developers to focus directly on scene creation.

2. Explain the concept and importance of the Game Loop (or requestAnimationFrame / useFrame) in interactive 3D applications.
The Game Loop is the core engine in interactive 3D applications that continuously updates object movements, physics calculations, and user inputs, redrawing the screen ideally 60 times per second. Mechanisms like requestAnimationFrame or useFrame synchronize this loop with the browser's refresh rate, ensuring animations run smoothly, without stuttering, and are optimized for device performance.

3. What is the main architectural difference between building a scene in Vanilla Three.js versus the component-driven reactive state model of React Three Fiber?
The main difference lies in their approach: Vanilla Three.js relies on an imperative architecture where scenes, lights, and meshes are coded and managed manually step-by-step using traditional JavaScript. In contrast, React Three Fiber wraps Three.js objects into declarative React components, allowing the scene elements to update automatically in response to the application's reactive state, making code much more modular and reusable.