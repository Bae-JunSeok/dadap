import React from 'react';
import Dashboard from '../components/Content/Dashboard';
import FrostedCard from '../components/Content/FrostedCard';
import Footer from '../components/Footer/Footer';

const Main: React.FC = () => {
  return (
    <>
      {/* 섹션 1: Dashboard (Starter + Studylog) */}
      <section className="h-screen w-full snap-start flex justify-center items-center p-4 pt-24">
        <Dashboard />
      </section>

      {/* 섹션 2: FrostedCard */}
      <section className="h-screen w-full snap-start flex justify-center items-center">
        <FrostedCard />
      </section>

      {/* 섹션 3: Footer */}
      <section className="h-auto w-full snap-start flex items-end">
        <Footer />
      </section>
    </>
  );
};

export default Main;
