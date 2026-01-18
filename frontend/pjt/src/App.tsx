import Starter from './components/Starter'
import Studylog from './components/Studylog';
import Slider from './components/Slider';

function App() {
  return (
    /* flex-col: 자식 요소를 세로로 배치
       items-center: 세로 배치 상태에서 가로 중앙 정렬
       gap-8: 컴포넌트 사이의 수직 간격 (원하는 크기로 조절 가능)
    */
    <div className="min-h-screen bg-black flex flex-col items-center py-10 px-4 gap-8">
      <Starter />
      <Slider />
      <Studylog />
    </div>
  );
}

export default App;