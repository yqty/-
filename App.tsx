import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ResultsDisplay } from './components/ResultsDisplay';
import { LogoIcon, MagicWandIcon } from './components/icons';
import { fileToBase64 } from './utils';
import { generateECommerceImages } from './services/geminiService';
import { GeneratedImage } from './types';

const App: React.FC = () => {
  const [productImage, setProductImage] = useState<{ file: File; base64: string } | null>(null);
  const [modelImage, setModelImage] = useState<{ file: File; base64: string } | null>(null);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleProductImageUpload = async (file: File) => {
    const base64 = await fileToBase64(file);
    setProductImage({ file, base64 });
  };

  const handleModelImageUpload = async (file: File) => {
    const base64 = await fileToBase64(file);
    setModelImage({ file, base64 });
  };

  const handleGenerateClick = useCallback(async () => {
    if (!productImage || !modelImage) {
      setError("请上传产品图和模特图。");
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);

    try {
      const results = await generateECommerceImages(productImage.base64, modelImage.base64);
      setGeneratedImages(results);
    } catch (err) {
      console.error(err);
      setError("图片生成失败，请稍后重试。");
    } finally {
      setIsLoading(false);
    }
  }, [productImage, modelImage]);

  const canGenerate = productImage && modelImage && !isLoading;

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans flex flex-col">
      <header className="p-4 border-b border-gray-700/50">
        <div className="container mx-auto flex items-center gap-3">
          <LogoIcon className="w-8 h-8 text-cyan-400" />
          <h1 className="text-xl font-bold tracking-tight">抖音电商主图生成器</h1>
        </div>
      </header>

      <main className="flex-grow container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Controls Section */}
          <div className="bg-gray-800/50 rounded-2xl p-6 shadow-2xl border border-gray-700/50 flex flex-col gap-6">
            <h2 className="text-2xl font-semibold text-gray-100">上传图片</h2>
            <p className="text-gray-400 -mt-4">请提供一张清晰的产品图和一张模特图，AI 将为您合成电商主图。</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ImageUploader
                id="product-image"
                label="产品图"
                onImageUpload={handleProductImageUpload}
              />
              <ImageUploader
                id="model-image"
                label="模特图"
                onImageUpload={handleModelImageUpload}
              />
            </div>

            {error && <div className="text-red-400 bg-red-900/50 p-3 rounded-lg text-center">{error}</div>}

            <button
              onClick={handleGenerateClick}
              disabled={!canGenerate}
              className={`w-full flex items-center justify-center gap-2 text-lg font-semibold py-3 px-6 rounded-lg transition-all duration-300
                ${canGenerate
                  ? 'bg-cyan-500 hover:bg-cyan-400 text-gray-900 shadow-lg shadow-cyan-500/20'
                  : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                }`}
            >
              <MagicWandIcon className="w-6 h-6" />
              {isLoading ? '正在生成中...' : '开始生成'}
            </button>
          </div>

          {/* Results Section */}
          <div className="bg-gray-800/50 rounded-2xl p-6 shadow-2xl border border-gray-700/50">
            <h2 className="text-2xl font-semibold text-gray-100 mb-4">生成结果</h2>
            <ResultsDisplay isLoading={isLoading} images={generatedImages} error={error} />
          </div>
        </div>
      </main>

      <footer className="text-center p-4 text-gray-500 text-sm">
        <p>由 Gemini API 强力驱动</p>
      </footer>
    </div>
  );
};

export default App;
