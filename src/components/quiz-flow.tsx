"use client";

import { useState, useRef, type FormEvent, ChangeEvent } from "react";
import { useToast } from "@/hooks/use-toast";
import { extractTextAction } from "@/app/actions";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, UploadCloud, FileText, BookText, ArrowLeft } from "lucide-react";
import { Textarea } from "./ui/textarea";

type FlowState = "upload" | "extracting" | "display";

function FileUploader({ onExtract, isExtracting }: { onExtract: (fileDataUri: string) => void, isExtracting: boolean }) {
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 10 * 1024 * 1024) { // 10MB limit
        toast({
          variant: "destructive",
          title: "File too large",
          description: "Please upload a file smaller than 10MB.",
        });
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile.size > 10 * 1024 * 1024) { // 10MB limit
            toast({
              variant: "destructive",
              title: "File too large",
              description: "Please upload a file smaller than 10MB.",
            });
            return;
        }
      setFile(droppedFile);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
        toast({
            variant: "destructive",
            title: "No file selected",
            description: "Please upload a file to extract text.",
        });
        return;
    }

    const reader = new FileReader();
    reader.onload = (readEvent) => {
      const fileDataUri = readEvent.target?.result as string;
      onExtract(fileDataUri);
    };
    reader.onerror = () => {
        toast({
            variant: "destructive",
            title: "Error reading file",
            description: "Could not read the selected file.",
        });
    }
    reader.readAsDataURL(file);
  };
  
  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookText className="w-6 h-6" /> Extract Text from File
        </CardTitle>
        <CardDescription>
          Upload a text, PDF, or image file to extract its content.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent>
            <div 
                className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
                onClick={triggerFileSelect}
                onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                onDrop={handleDrop}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".txt,.md,.text,.pdf,.png,.jpg,.jpeg,.webp"
                />
                {!file ? (
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <UploadCloud className="w-10 h-10" />
                        <p className="font-semibold">Click to upload or drag and drop</p>
                        <p className="text-xs">TXT, PDF, or Image files (max 10MB)</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-2 text-foreground">
                        <FileText className="w-10 h-10 text-primary" />
                        <p className="font-semibold">File selected:</p>
                        <p className="text-sm">{file.name}</p>
                    </div>
                )}
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full" disabled={isExtracting || !file}>
            {isExtracting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Extract Text
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}


function TextDisplay({ text, onBack }: { text: string; onBack: () => void }) {
    return (
        <Card className="w-full max-w-4xl mx-auto shadow-lg">
            <CardHeader>
                <CardTitle>Extracted Text</CardTitle>
                <CardDescription>This is the text content extracted from your file.</CardDescription>
            </CardHeader>
            <CardContent>
                <Textarea
                    readOnly
                    value={text}
                    className="w-full h-96 resize-none"
                    placeholder="No text was extracted."
                />
            </CardContent>
            <CardFooter>
                <Button onClick={onBack}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Upload
                </Button>
            </CardFooter>
        </Card>
    );
}


export function QuizFlow() {
  const [flowState, setFlowState] = useState<FlowState>("upload");
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const { toast } = useToast();

  const handleExtract = async (fileDataUri: string) => {
    setFlowState("extracting");
    const { text, error } = await extractTextAction({ fileDataUri });
    if (error || text === null) {
      toast({
        variant: "destructive",
        title: "Extraction Failed",
        description: error || "Could not extract text from the provided file.",
      });
      setFlowState("upload");
    } else {
      setExtractedText(text);
      setFlowState("display");
    }
  };
  
  const handleBackToUpload = () => {
    setExtractedText(null);
    setFlowState("upload");
  }

  const isLoading = flowState === 'extracting';

  return (
    <div className="container py-12 md:py-16">
      {isLoading && (
        <div className="flex flex-col items-center justify-center gap-4 p-8">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-muted-foreground">Extracting text from your file...</p>
        </div>
      )}

      {flowState === 'upload' && !isLoading && <FileUploader onExtract={handleExtract} isExtracting={flowState === 'extracting'} />}
      {flowState === 'display' && extractedText !== null && <TextDisplay text={extractedText} onBack={handleBackToUpload} />}
    </div>
  );
}
