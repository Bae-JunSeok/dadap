import React from 'react';
import { Github, Mail, Linkedin } from 'lucide-react';

const LeftContent: React.FC = () => {
  return (
    <div className="w-full">
      <div className="bg-[#1c1c1c] p-6 rounded-lg text-white">
        <div className="flex flex-col items-center">

          <h2 className="text-2xl font-bold">User Name</h2>
          <p className="text-gray-400">user.email@example.com</p>
        </div>
        <div className="mt-6">
          <p className="text-center">
            This is a bio placeholder. You can add a short description about yourself here.
          </p>
        </div>
        <div className="mt-6 flex justify-center space-x-4">
          <a href="#" className="text-gray-400 hover:text-white">
            <Github />
          </a>
          <a href="#" className="text-gray-400 hover:text-white">
            <Mail />
          </a>
          <a href="#" className="text-gray-400 hover:text-white">
            <Linkedin />
          </a>
        </div>
      </div>
    </div>
  );
};

export default LeftContent;
