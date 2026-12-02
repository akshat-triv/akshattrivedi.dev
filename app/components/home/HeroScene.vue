<script setup lang="ts">
import type { Material, Mesh } from 'three'

const props = withDefaults(defineProps<{
  forceFallback?: boolean
}>(), {
  forceFallback: false,
})

const canvasHost = useTemplateRef<HTMLElement>('canvasHost')
const { prefersReducedMotion } = useReducedMotion()
const { resolved } = useTheme()

const initFailed = ref(false)
const sceneReady = ref(false)

const showFallback = computed(() => {
  return props.forceFallback
    || prefersReducedMotion.value
    || initFailed.value
    || !sceneReady.value
})

let cleanup: (() => void) | null = null

function readCssColor(token: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(token)
    .trim()

  return value || fallback
}

async function mountScene() {
  cleanup?.()
  cleanup = null
  sceneReady.value = false
  initFailed.value = false

  if (
    !import.meta.client
    || props.forceFallback
    || prefersReducedMotion.value
    || !canvasHost.value
  ) {
    return
  }

  try {
    const THREE = await import('three')
    const host = canvasHost.value

    if (!host) {
      return
    }

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
    camera.position.set(0, 0.35, 4.1)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    host.replaceChildren(renderer.domElement)

    const group = new THREE.Group()
    scene.add(group)

    const createMaterial = (opacity = 0.92) => new THREE.MeshStandardMaterial({
      color: new THREE.Color(readCssColor('--color-accent', '#0f6b5c')),
      metalness: 0.28,
      roughness: 0.42,
      transparent: true,
      opacity,
    })

    const geometries = [
      new THREE.IcosahedronGeometry(0.9, 0),
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.TetrahedronGeometry(0.42, 0),
    ]

    const meshes: Mesh[] = geometries.map((geometry, index) => {
      const mesh = new THREE.Mesh(geometry, createMaterial(index === 0 ? 0.9 : 0.85))
      mesh.position.set((index - 1) * 1.05, index === 1 ? 0.38 : -0.08, index === 0 ? -0.25 : 0.12)
      group.add(mesh)
      return mesh
    })

    const wire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15, 0),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(readCssColor('--color-border', '#d4dae3')),
        wireframe: true,
        transparent: true,
        opacity: 0.45,
      }),
    )
    group.add(wire)

    const light = new THREE.DirectionalLight(0xffffff, 1.15)
    light.position.set(2.2, 3, 4)
    scene.add(light)
    scene.add(new THREE.AmbientLight(0xffffff, 0.5))

    const pointer = { x: 0, y: 0 }
    let frame = 0
    let inView = true
    let pageVisible = document.visibilityState === 'visible'

    const resize = () => {
      const width = Math.max(host.clientWidth, 1)
      const height = Math.max(host.clientHeight, 1)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }

    const onPointerMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = ((event.clientY - rect.top) / rect.height) * 2 - 1
    }

    const syncThemeColors = () => {
      const accent = new THREE.Color(readCssColor('--color-accent', '#0f6b5c'))
      const border = new THREE.Color(readCssColor('--color-border', '#d4dae3'))

      for (const mesh of meshes) {
        const material = mesh.material as Material & { color?: InstanceType<typeof THREE.Color> }
        material.color?.copy(accent)
      }

      const wireMaterial = wire.material as Material & { color?: InstanceType<typeof THREE.Color> }
      wireMaterial.color?.copy(border)
    }

    const observer = new IntersectionObserver((entries) => {
      inView = entries.some(entry => entry.isIntersecting)
    }, { threshold: 0.08 })
    observer.observe(host)

    const onVisibility = () => {
      pageVisible = document.visibilityState === 'visible'
    }

    const renderLoop = () => {
      frame = window.requestAnimationFrame(renderLoop)

      if (!inView || !pageVisible) {
        return
      }

      group.rotation.y += 0.0035 + pointer.x * 0.012
      group.rotation.x += 0.0018 + pointer.y * 0.01
      meshes[1]!.rotation.z += 0.008
      wire.rotation.y -= 0.002
      renderer.render(scene, camera)
    }

    resize()
    syncThemeColors()
    renderLoop()
    sceneReady.value = true

    window.addEventListener('resize', resize)
    host.addEventListener('pointermove', onPointerMove)
    document.addEventListener('visibilitychange', onVisibility)

    const stopWatch = watch(resolved, () => {
      syncThemeColors()
    })

    cleanup = () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      host.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('visibilitychange', onVisibility)
      observer.disconnect()
      stopWatch()

      for (const geometry of geometries) {
        geometry.dispose()
      }
      wire.geometry.dispose()

      for (const mesh of meshes) {
        const material = mesh.material
        if (Array.isArray(material)) {
          material.forEach(item => item.dispose())
        }
        else {
          material.dispose()
        }
      }
      ;(wire.material as Material).dispose()

      renderer.dispose()
      host.replaceChildren()
      sceneReady.value = false
    }
  }
  catch {
    initFailed.value = true
    sceneReady.value = false
  }
}

watch(
  () => [props.forceFallback, prefersReducedMotion.value] as const,
  async ([forceFallback, reducedMotion]) => {
    if (forceFallback || reducedMotion) {
      cleanup?.()
      cleanup = null
      sceneReady.value = false
      return
    }

    await nextTick()
    await mountScene()
  },
)

onMounted(async () => {
  await mountScene()
})

onBeforeUnmount(() => {
  cleanup?.()
  cleanup = null
})
</script>

<template>
  <div
    class="hero-scene"
    aria-hidden="true"
  >
    <div
      ref="canvasHost"
      class="hero-scene__canvas"
    />

    <div
      v-show="showFallback"
      class="hero-scene__fallback"
      data-testid="hero-scene-fallback"
    >
      <div class="hero-scene__shape hero-scene__shape--a" />
      <div class="hero-scene__shape hero-scene__shape--b" />
      <div class="hero-scene__shape hero-scene__shape--c" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.hero-scene {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  min-block-size: 16rem;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background:
    radial-gradient(
      circle at 28% 28%,
      color-mix(in srgb, var(--color-accent) 16%, transparent),
      transparent 55%
    ),
    linear-gradient(
      160deg,
      var(--color-surface),
      color-mix(in srgb, var(--color-bg-accent) 65%, var(--color-surface))
    );
}

.hero-scene__canvas,
.hero-scene__fallback {
  position: absolute;
  inset: 0;
}

.hero-scene__canvas :deep(canvas) {
  display: block;
  width: 100% !important;
  height: 100% !important;
}

.hero-scene__shape {
  position: absolute;
  border: 1px solid color-mix(in srgb, var(--color-accent) 50%, var(--color-border));
}

.hero-scene__shape--a {
  inset: 18% 20%;
  border-radius: 1.1rem;
  transform: rotate(16deg);
}

.hero-scene__shape--b {
  inset: 34% 36%;
  border-radius: 50%;
}

.hero-scene__shape--c {
  width: 18%;
  height: 18%;
  top: 22%;
  right: 24%;
  border-radius: 0.35rem;
  transform: rotate(-12deg);
}
</style>
