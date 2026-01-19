import Starter from './components/Starter'
import Studylog from './components/Studylog';
import Slider from './components/Slider';

function App() {
  return (
    <div className="h-screen overflow-y-auto snap-y snap-mandatory flex flex-col bg-black">
      <div className="h-screen flex-shrink-0 snap-start flex items-center justify-center px-4">
        <Starter />
      </div>
      <div className="h-screen flex-shrink-0 snap-start flex items-center justify-center px-4">
        <Slider />
      </div>
      <div className="h-screen flex-shrink-0 snap-start flex items-center justify-center px-4">
        <Studylog />
      </div>
    </div>
  );
}

export default App;