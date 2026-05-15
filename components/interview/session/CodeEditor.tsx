'use client';
import React, { useState } from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  language = 'javascript',
}) => {
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const [fontSize, setFontSize] = useState(14);

  const languages = [
    { value: 'javascript', label: 'JavaScript', icon: '🟨' },
    { value: 'python', label: 'Python', icon: '🐍' },
    { value: 'cpp', label: 'C++', icon: '⚙️' },
    { value: 'java', label: 'Java', icon: '☕' },
  ];

  const getLanguageTemplate = (lang: string) => {
    switch (lang) {
      case 'javascript':
        return '// Write your JavaScript solution here\nfunction solution() {\n  \n}\n';
      case 'python':
        return '# Write your Python solution here\ndef solution():\n    pass\n';
      case 'cpp':
        return '// Write your C++ solution here\n#include <iostream>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n';
      case 'java':
        return '// Write your Java solution here\npublic class Solution {\n    public static void main(String[] args) {\n        \n    }\n}\n';
      default:
        return '';
    }
  };

  const handleLanguageChange = (lang: string) => {
    setSelectedLanguage(lang);
    if (!value || value.trim() === '') {
      onChange(getLanguageTemplate(lang));
    }
  };

  const handleInsertTemplate = () => {
    onChange(getLanguageTemplate(selectedLanguage));
  };

  const lineCount = value.split('\n').length;
  const lines = Array.from({ length: Math.max(lineCount, 20) }, (_, i) => i + 1);

  return (
    <div className="space-y-4">
      {/* Editor Toolbar */}
      <div className="flex items-center justify-between bg-gray-800 text-white p-3 rounded-t-xl">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">Language:</span>
          <div className="flex gap-2">
            {languages.map((lang) => (
              <button
                key={lang.value}
                onClick={() => handleLanguageChange(lang.value)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  selectedLanguage === lang.value
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <span className="mr-1">{lang.icon}</span>
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleInsertTemplate}
            className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-medium transition-colors"
          >
            📄 Insert Template
          </button>
          
          <div className="flex items-center gap-2">
            <span className="text-sm">Font Size:</span>
            <button
              onClick={() => setFontSize(Math.max(10, fontSize - 2))}
              className="w-7 h-7 bg-gray-700 hover:bg-gray-600 rounded flex items-center justify-center"
            >
              -
            </button>
            <span className="text-sm w-8 text-center">{fontSize}</span>
            <button
              onClick={() => setFontSize(Math.min(24, fontSize + 2))}
              className="w-7 h-7 bg-gray-700 hover:bg-gray-600 rounded flex items-center justify-center"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Code Editor Area */}
      <div className="flex border-2 border-gray-300 rounded-b-xl overflow-hidden bg-gray-900">
        {/* Line Numbers */}
        <div className="bg-gray-800 text-gray-400 p-4 select-none" style={{ fontSize: `${fontSize}px` }}>
          {lines.map((line) => (
            <div key={line} className="text-right font-mono leading-6">
              {line}
            </div>
          ))}
        </div>

        {/* Code Input */}
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={getLanguageTemplate(selectedLanguage)}
          className="flex-1 p-4 bg-gray-900 text-gray-100 font-mono outline-none resize-none leading-6"
          style={{ 
            fontSize: `${fontSize}px`,
            minHeight: '500px',
            tabSize: 4,
          }}
          spellCheck={false}
          onKeyDown={(e) => {
            // Handle Tab key
            if (e.key === 'Tab') {
              e.preventDefault();
              const start = e.currentTarget.selectionStart;
              const end = e.currentTarget.selectionEnd;
              const newValue = value.substring(0, start) + '    ' + value.substring(end);
              onChange(newValue);
              // Set cursor position after tab
              setTimeout(() => {
                e.currentTarget.selectionStart = e.currentTarget.selectionEnd = start + 4;
              }, 0);
            }
          }}
        />
      </div>

      {/* Editor Info */}
      <div className="flex items-center justify-between text-xs text-gray-600 bg-gray-50 p-3 rounded-lg">
        <div className="flex items-center gap-4">
          <span>Lines: {lineCount}</span>
          <span>Characters: {value.length}</span>
          <span>Language: {languages.find(l => l.value === selectedLanguage)?.label}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-green-600">💡</span>
          <span>Press Tab for indentation • Use proper formatting</span>
        </div>
      </div>
    </div>
  );
};
