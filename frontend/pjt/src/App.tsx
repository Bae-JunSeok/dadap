import { useState } from 'react'
import './App.css'
import Starter from './components/Starter'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <Starter />
    </>
  )
}

export default App
