"use client";

import { useState, useRef, type FormEvent, ChangeEvent } from "react";
import { useToast } from "@/hooks/use-toast";
import { generateQuizAction, getFeedbackAction } from "@/app/actions";
import type { ParsedQuiz, QuizQuestion } from "@/types/quiz";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Loader2, UploadCloud, FileText, Wand2, ArrowLeft, Check, X, Info } from "lucide-react";
import { Progress } from "./ui/progress";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

type FlowState = "upload" | "generating" | "quiz" | "feedback";

type UserAnswers = { [key: number]: string };

function FileUploader({ onGenerate, isGenerating }: { onGenerate: (fileDataUri: string) => void, isGenerating: boolean }) {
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
            description: "Please upload a file to generate a quiz.",
        });
        return;
    }

    const reader = new FileReader();
    reader.onload = (readEvent) => {
      const fileDataUri = readEvent.target?.result as string;
      onGenerate(fileDataUri);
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
          <Wand2 className="w-6 h-6" /> Create a Quiz from a File
        </CardTitle>
        <CardDescription>
          Upload a text, PDF, or image file to generate a quiz.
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
          <Button type="submit" className="w-full" disabled={isGenerating || !file}>
            {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Generate Quiz
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}


function QuizTaker({ quiz, onBack, onSubmit }: { quiz: ParsedQuiz, onBack: () => void, onSubmit: (answers: UserAnswers) => void }) {
  const [userAnswers, setUserAnswers] = useState<UserAnswers>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const totalQuestions = quiz.questions.length;
  const currentQuestion = quiz.questions[currentQuestionIndex];
  
  const handleAnswerChange = (questionId: number, answer: string) => {
    setUserAnswers(prev => ({ ...prev, [questionId]: answer }));
  };
  
  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };
  
  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(userAnswers);
  };

  const allAnswered = Object.keys(userAnswers).length === totalQuestions;

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-lg">
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle>{quiz.title}</CardTitle>
          <CardDescription>
            Question {currentQuestionIndex + 1} of {totalQuestions}
          </CardDescription>
          <Progress value={((currentQuestionIndex + 1) / totalQuestions) * 100} className="w-full" />
        </CardHeader>
        <CardContent className="space-y-6">
            <div key={currentQuestion.id} className="space-y-4">
              <p className="font-semibold text-lg">{currentQuestion.question}</p>
              <RadioGroup
                value={userAnswers[currentQuestion.id] || ''}
                onValueChange={(value) => handleAnswerChange(currentQuestion.id, value)}
                className="space-y-2"
              >
                {Object.entries(currentQuestion.options).map(([key, value]) => (
                  <div key={key} className="flex items-center space-x-2">
                    <RadioGroupItem value={key} id={`${currentQuestion.id}-${key}`} />
                    <Label htmlFor={`${currentQuestion.id}-${key}`}>{key}. {value}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button type="button" variant="outline" onClick={onBack}>
            <ArrowLeft className="mr-2" /> Start Over
          </Button>
          <div className="flex gap-2">
              <Button type="button" variant="ghost" onClick={handlePrevious} disabled={currentQuestionIndex === 0}>
                Previous
              </Button>
              {currentQuestionIndex < totalQuestions - 1 && (
                  <Button type="button" onClick={handleNext}>
                      Next
                  </Button>
              )}
              {currentQuestionIndex === totalQuestions - 1 && (
                  <Button type="submit" disabled={!allAnswered}>
                      Get Feedback
                  </Button>
              )}
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}

function FeedbackDisplay({ feedback, onBack }: { feedback: QuizQuestion[], onBack: () => void }) {
  const correctCount = feedback.filter(f => f.isCorrect).length;
  const totalCount = feedback.length;
  const score = totalCount > 0 ? (correctCount / totalCount) * 100 : 0;

  return (
      <Card className="w-full max-w-4xl mx-auto shadow-lg">
          <CardHeader>
              <CardTitle>Quiz Results</CardTitle>
              <CardDescription>You scored {correctCount} out of {totalCount} ({score.toFixed(0)}%)</CardDescription>
              <Progress value={score} />
          </CardHeader>
          <CardContent className="space-y-6">
              {feedback.map((item) => (
                  <div key={item.id} className="space-y-2 p-4 rounded-lg border">
                      <p className="font-semibold">{item.id}. {item.question}</p>
                      <div className="flex items-center gap-2">
                          {item.isCorrect ? <Check className="text-green-500" /> : <X className="text-red-500" />}
                          <p>Your answer: {item.options[item.userAnswer!] || 'Not answered'}</p>
                          {!item.isCorrect && <Badge variant="outline">Correct: {item.options[item.correctAnswer]}</Badge>}
                      </div>
                      <Alert variant={item.isCorrect ? "default" : "destructive"} className="mt-2 bg-muted/50">
                          <Info className="h-4 w-4"/>
                          <AlertTitle>Explanation</AlertTitle>
                          <AlertDescription>{item.explanation}</AlertDescription>
                      </Alert>
                  </div>
              ))}
          </CardContent>
          <CardFooter>
              <Button onClick={onBack}>
                  <ArrowLeft className="mr-2" /> Take Another Quiz
              </Button>
          </CardFooter>
      </Card>
  );
}


export function QuizFlow() {
  const [flowState, setFlowState] = useState<FlowState>("upload");
  const [quizData, setQuizData] = useState<ParsedQuiz | null>(null);
  const [feedbackData, setFeedbackData] = useState<QuizQuestion[] | null>(null);
  const { toast } = useToast();

  const handleGenerateQuiz = async (fileDataUri: string) => {
    setFlowState("generating");
    const { quiz, error } = await generateQuizAction({ fileDataUri });
    if (error || quiz === null) {
      toast({
        variant: "destructive",
        title: "Quiz Generation Failed",
        description: error || "Could not generate a quiz from the provided file.",
      });
      setFlowState("upload");
    } else {
      setQuizData(quiz);
      setFlowState("quiz");
    }
  };

  const handleGetFeedback = async (userAnswers: UserAnswers) => {
    if (!quizData) return;
    setFlowState("generating");
    const feedbackInput = quizData.questions.map(q => ({
      ...q,
      userAnswer: userAnswers[q.id] || '',
    }));
  
    const { feedback, error } = await getFeedbackAction({ quizQuestions: feedbackInput });

    if (error || feedback === null) {
      toast({
        variant: "destructive",
        title: "Feedback Failed",
        description: error || "Could not get feedback for the quiz.",
      });
      setFlowState("quiz");
    } else {
      setFeedbackData(feedback);
      setFlowState("feedback");
    }
  };
  
  const handleBackToUpload = () => {
    setQuizData(null);
    setFeedbackData(null);
    setFlowState("upload");
  }

  const isLoading = flowState === 'generating';

  return (
    <div className="container py-12 md:py-16">
      {isLoading && (
        <div className="flex flex-col items-center justify-center gap-4 p-8">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-muted-foreground">The AI is working its magic...</p>
        </div>
      )}

      {flowState === 'upload' && !isLoading && <FileUploader onGenerate={handleGenerateQuiz} isGenerating={isLoading} />}
      {flowState === 'quiz' && quizData && <QuizTaker quiz={quizData} onBack={handleBackToUpload} onSubmit={handleGetFeedback} />}
      {flowState === 'feedback' && feedbackData && <FeedbackDisplay feedback={feedbackData} onBack={handleBackToUpload} />}
    </div>
  );
}
