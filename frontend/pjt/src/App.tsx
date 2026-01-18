
import Studylog from './components/Studylog';
import Slider from './components/Slider';

function App() {
  return (
    // bg-gray-50 -> bg-black 으로 변경했습니다
    <div className="min-h-screen bg-black flex justify-center py-10 px-4">
      <Slider />
      <Studylog />
    </div>
  );
}

export default App;