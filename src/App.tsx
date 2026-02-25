import { useState, useEffect } from 'react';

interface ColorStop {
  id: string;
  color: string;
  position: number;
}

export function App() {
  const [gradientType, setGradientType] = useState<'linear' | 'radial' | 'conic'>('linear');
  const [angle, setAngle] = useState<number>(90);
  const [colorStops, setColorStops] = useState<ColorStop[]>([
    { id: '1', color: '#ff0000', position: 0 },
    { id: '2', color: '#0000ff', position: 100 }
  ]);
  const [cssCode, setCssCode] = useState<string>('');

  // Generate CSS code whenever inputs change
  useEffect(() => {
    let gradientValue = '';
    
    switch (gradientType) {
      case 'linear':
        gradientValue = `linear-gradient(${angle}deg, ${colorStops
          .sort((a, b) => a.position - b.position)
          .map(stop => `${stop.color} ${stop.position}%`)
          .join(', ')})`;
        break;
      case 'radial':
        gradientValue = `radial-gradient(circle, ${colorStops
          .sort((a, b) => a.position - b.position)
          .map(stop => `${stop.color} ${stop.position}%`)
          .join(', ')})`;
        break;
      case 'conic':
        gradientValue = `conic-gradient(from ${angle}deg, ${colorStops
          .sort((a, b) => a.position - b.position)
          .map(stop => `${stop.color} ${stop.position}%`)
          .join(', ')})`;
        break;
    }
    
    setCssCode(`background: ${gradientValue};`);
  }, [gradientType, angle, colorStops]);

  const addColorStop = () => {
    const newPosition = colorStops.length > 0 
      ? Math.min(100, Math.max(0, colorStops[colorStops.length - 1].position + 20))
      : 50;
    
    const newColorStop: ColorStop = {
      id: Date.now().toString(),
      color: '#00ff00',
      position: newPosition
    };
    
    setColorStops([...colorStops, newColorStop]);
  };

  const removeColorStop = (id: string) => {
    if (colorStops.length <= 2) return; // Keep at least 2 stops
    setColorStops(colorStops.filter(stop => stop.id !== id));
  };

  const updateColorStop = (id: string, color: string) => {
    setColorStops(
      colorStops.map(stop => 
        stop.id === id ? { ...stop, color } : stop
      )
    );
  };

  const updatePosition = (id: string, position: number) => {
    setColorStops(
      colorStops.map(stop => 
        stop.id === id ? { ...stop, position: Math.max(0, Math.min(100, position)) } : stop
      )
    );
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(cssCode);
  };

  const sortedColorStops = [...colorStops].sort((a, b) => a.position - b.position);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Gradient Generator</h1>
          <p className="text-gray-600">Create beautiful gradients with customizable color stops and angles</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Controls Panel */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">Controls</h2>
            
            {/* Gradient Type Selector */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Gradient Type</label>
              <div className="grid grid-cols-3 gap-2">
                {(['linear', 'radial', 'conic'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => setGradientType(type)}
                    className={`py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                      gradientType === type
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Angle Control (for linear and conic) */}
            {(gradientType === 'linear' || gradientType === 'conic') && (
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Angle: {angle}°
                  </label>
                  <span className="text-xs text-gray-500">Drag to rotate</span>
                </div>
                <div className="relative">
                  <input
                    type="range"
                    min="0"
                    max="360"
                    value={angle}
                    onChange={(e) => setAngle(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>0°</span>
                    <span>90°</span>
                    <span>180°</span>
                    <span>270°</span>
                    <span>360°</span>
                  </div>
                </div>
              </div>
            )}

            {/* Color Stops */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-3">
                <label className="block text-sm font-medium text-gray-700">Color Stops</label>
                <button
                  onClick={addColorStop}
                  className="text-sm bg-blue-500 hover:bg-blue-600 text-white py-1 px-3 rounded-lg transition-colors"
                >
                  Add Stop
                </button>
              </div>
              
              <div className="space-y-3">
                {sortedColorStops.map((stop) => (
                  <div key={stop.id} className="flex items-center space-x-3">
                    <div className="relative flex-shrink-0">
                      <input
                        type="color"
                        value={stop.color}
                        onChange={(e) => updateColorStop(stop.id, e.target.value)}
                        className="w-10 h-10 border-0 rounded cursor-pointer bg-transparent"
                      />
                    </div>
                    <div className="flex-grow">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={stop.position}
                        onChange={(e) => updatePosition(stop.id, parseInt(e.target.value))}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>0%</span>
                        <span>{stop.position}%</span>
                        <span>100%</span>
                      </div>
                    </div>
                    <button
                      onClick={() => removeColorStop(stop.id)}
                      disabled={colorStops.length <= 2}
                      className={`p-2 rounded-full ${
                        colorStops.length <= 2
                          ? 'text-gray-300 cursor-not-allowed'
                          : 'text-red-500 hover:bg-red-50'
                      }`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Preview and Output */}
          <div className="space-y-8">
            {/* Live Preview */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-800">Preview</h2>
              </div>
              <div 
                className="h-64 w-full"
                style={{
                  background: gradientType === 'linear' 
                    ? `linear-gradient(${angle}deg, ${sortedColorStops.map(stop => `${stop.color} ${stop.position}%`).join(', ')})`
                    : gradientType === 'radial'
                    ? `radial-gradient(circle, ${sortedColorStops.map(stop => `${stop.color} ${stop.position}%`).join(', ')})`
                    : `conic-gradient(from ${angle}deg, ${sortedColorStops.map(stop => `${stop.color} ${stop.position}%`).join(', ')})`
                }}
              />
            </div>

            {/* CSS Output */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-800">CSS Code</h2>
                <button
                  onClick={copyToClipboard}
                  className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 py-1 px-3 rounded-lg transition-colors flex items-center"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                    <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                  </svg>
                  Copy
                </button>
              </div>
              <pre className="p-6 bg-gray-800 text-green-400 text-sm overflow-x-auto">
                {cssCode}
              </pre>
            </div>
          </div>
        </div>

        <footer className="mt-12 text-center text-gray-500 text-sm">
          <p>Gradient Generator • Create beautiful CSS gradients</p>
        </footer>
      </div>
    </div>
  );
}