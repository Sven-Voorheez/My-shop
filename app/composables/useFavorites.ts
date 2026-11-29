export function useFavorites() {
  const favorites = useState<number[]>('favorites', () => [])

  function loadFavorites() {
    if (!import.meta.client) return

    try {
      const saved = localStorage.getItem('favorites')
      favorites.value = saved ? JSON.parse(saved) : []
    } catch {
      favorites.value = []
    }
  }

  function toggleFavorite(id: number) {
    if (favorites.value.includes(id)) {
      favorites.value = favorites.value.filter(item => item !== id)
    } else {
      favorites.value.push(id)
    }

    if (import.meta.client) {
      localStorage.setItem('favorites', JSON.stringify(favorites.value))
    }
  }

  return { favorites, toggleFavorite, loadFavorites }
}