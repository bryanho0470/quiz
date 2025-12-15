"use client";

import { useState, useMemo, type FormEvent, useRef, ChangeEvent } from "react";
import { useToast } from "@/hooks/use-toast";
import { generateQuizAction, getFeedbackAction } from "@/app/actions";
import type { ParsedQuiz, QuizQuestion } from "@/types/quiz";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Loader2, BookText, HelpCircle, CheckCircle2, XCircle, ArrowLeft, Lightbulb, Trophy, UploadCloud, FileText } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";

type QuizFlowState = "generate" | "generating" | "taking" | "submitting" | "results";

function QuizGenerator({ onGenerate, isGenerating }: { onGenerate: (text: string) => void, isGenerating: boolean }) {
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          variant: "destructive",
          title: "File too large",
          description: "Please upload a file smaller than 5MB.",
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
        if (droppedFile.size > 5 * 1024 * 1024) { // 5MB limit
            toast({
              variant: "destructive",
              title: "File too large",
              description: "Please upload a file smaller than 5MB.",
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
      const text = readEvent.target?.result as string;
      if (text.length < 50) {
        toast({
            variant: "destructive",
            title: "Content too short",
            description: "The file content must be at least 50 characters long.",
        });
        return;
      }
      onGenerate(text);
    };
    reader.onerror = () => {
        toast({
            variant: "destructive",
            title: "Error reading file",
            description: "Could not read the selected file.",
        });
    }
    reader.readAsText(file);
  };
  
  const triggerFileSelect = () => fileInputRef.current?.click();


  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookText className="w-6 h-6" /> Create a New Quiz
        </CardTitle>
        <CardDescription>
          Upload a text file to generate a quiz. For best results, use files with clear facts and information.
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
                    accept=".txt, .md, .text"
                />
                {!file ? (
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <UploadCloud className="w-10 h-10" />
                        <p className="font-semibold">Click to upload or drag and drop</p>
                        <p className="text-xs">TXT, MD, or TEXT files (max 5MB)</p>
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

function QuizTaker({ quiz, onSubmit, isSubmitting }: { quiz: ParsedQuiz; onSubmit: (answers: Record<number, string>) => void; isSubmitting: boolean }) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  const handleAnswerChange = (questionId: number, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = () => {
    onSubmit(answers);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
      <CardHeader>
        <CardTitle>{quiz.title}</CardTitle>
        <CardDescription>Question {currentQuestionIndex + 1} of {quiz.questions.length}</CardDescription>
        <Progress value={progress} className="w-full mt-4" />
      </CardHeader>
      <CardContent className="space-y-6 min-h-[250px]">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold flex items-start gap-3">
            <HelpCircle className="w-7 h-7 text-primary mt-1 flex-shrink-0" /> 
            <span>{currentQuestion.question}</span>
          </h3>
        </div>
        <RadioGroup
          value={answers[currentQuestion.id] || ""}
          onValueChange={(value) => handleAnswerChange(currentQuestion.id, value)}
          className="space-y-3"
        >
          {Object.entries(currentQuestion.options).map(([key, value]) => (
            <div key={key} className="flex items-center space-x-3 p-3 rounded-md border border-transparent has-[:checked]:border-primary has-[:checked]:bg-accent transition-all">
              <RadioGroupItem value={key} id={`${currentQuestion.id}-${key}`} />
              <Label htmlFor={`${currentQuestion.id}-${key}`} className="font-normal cursor-pointer flex-1">{key}. {value}</Label>
            </div>
          ))}
        </RadioGroup>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={handleBack} disabled={currentQuestionIndex === 0 || isSubmitting}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        {currentQuestionIndex < quiz.questions.length - 1 ? (
          <Button onClick={handleNext} disabled={!answers[currentQuestion.id]}>Next</Button>
        ) : (
          <Button onClick={handleSubmit} disabled={Object.keys(answers).length !== quiz.questions.length || isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit Quiz
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

function QuizResults({ results, onRestart }: { results: QuizQuestion[]; onRestart: () => void }) {
  const score = useMemo(() => {
    return results.filter((q) => q.isCorrect).length;
  }, [results]);

  const total = results.length;
  const scorePercentage = total > 0 ? Math.round((score / total) * 100) : 0;

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8">
      <Card className="shadow-lg">
        <CardHeader className="text-center items-center">
            <Trophy className="w-16 h-16 text-yellow-500 mb-2"/>
          <CardTitle className="text-3xl">Quiz Complete!</CardTitle>
          <CardDescription>Here's how you did.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <div className="text-6xl font-bold text-primary">{score} / {total}</div>
          <p className="text-xl text-muted-foreground">You scored {scorePercentage}%</p>
        </CardContent>
        <CardFooter>
          <Button onClick={onRestart} className="w-full">
            Create Another Quiz
          </Button>
        </CardFooter>
      </Card>
      
      <div className="space-y-4">
        <h3 className="text-2xl font-bold text-center">Review Your Answers</h3>
        <Accordion type="single" collapsible className="w-full">
          {results.map((q) => (
            <AccordionItem value={`item-${q.id}`} key={q.id}>
              <AccordionTrigger className="text-left hover:no-underline">
                <div className="flex items-center gap-3 w-full">
                    {q.isCorrect ? <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" /> : <XCircle className="w-5 h-5 text-destructive flex-shrink-0" />}
                    <span className="flex-1">Question {q.id}: {q.question}</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-2">
                <p>Your answer: <Badge variant={q.isCorrect ? "default" : "destructive"} className={cn(q.isCorrect && 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-100')}>{q.userAnswer ? `${q.userAnswer}. ${q.options[q.userAnswer]}` : 'Not answered'}</Badge></p>
                {!q.isCorrect && <p>Correct answer: <Badge className="bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-100">{q.correctAnswer}. {q.options[q.correctAnswer]}</Badge></p>}
                
                {q.explanation && (
                    <div className="flex items-start gap-3 p-3 bg-accent rounded-md">
                        <Lightbulb className="w-5 h-5 text-accent-foreground flex-shrink-0 mt-1" />
                        <p className="text-sm text-accent-foreground">{q.explanation}</p>
                    </div>
                )}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}


export function QuizFlow() {
  const [flowState, setFlowState] = useState<QuizFlowState>("generate");
  const [quiz, setQuiz] = useState<ParsedQuiz | null>(null);
  const [quizResults, setQuizResults] = useState<QuizQuestion[] | null>(null);
  const { toast } = useToast();

  const handleGenerate = async (text: string) => {
    setFlowState("generating");
    const { quiz: generatedQuiz, error } = await generateQuizAction({ text });
    if (error || !generatedQuiz) {
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: error || "Could not generate a quiz from the provided text.",
      });
      setFlowState("generate");
    } else {
      setQuiz(generatedQuiz);
      setFlowState("taking");
    }
  };

  const handleSubmit = async (answers: Record<number, string>) => {
    if (!quiz) return;
    setFlowState("submitting");

    const feedbackInput = {
      quizQuestions: quiz.questions.map(q => ({
        ...q,
        correctAnswer: `${q.correctAnswer}. ${q.options[q.correctAnswer]}`,
        userAnswer: answers[q.id] ? `${answers[q.id]}. ${q.options[answers[q.id]]}` : 'Not answered',
      }))
    };
    
    // @ts-ignore
    const { feedback, error } = await getFeedbackAction(feedbackInput);
    
    if (error || !feedback) {
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: error || "Could not get feedback for your answers.",
      });
      setFlowState("taking");
    } else {
        const resultsWithFeedback = quiz.questions.map(q => {
            const fb = feedback.find(f => f.question === q.question);
            return {
                ...q,
                userAnswer: answers[q.id],
                isCorrect: fb?.isCorrect,
                explanation: fb?.explanation,
            };
        });
      setQuizResults(resultsWithFeedback);
      setFlowState("results");
    }
  };

  const handleRestart = () => {
    setQuiz(null);
    setQuizResults(null);
    setFlowState("generate");
  };
  
  const isLoading = flowState === 'generating' || flowState === 'submitting';

  return (
    <div className="container py-12 md:py-16">
      {isLoading && (
        <div className="flex flex-col items-center justify-center gap-4 p-8">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-muted-foreground">{flowState === 'generating' ? 'Generating your quiz...' : 'Submitting answers...'}</p>
        </div>
      )}

      {flowState === 'generate' && <QuizGenerator onGenerate={handleGenerate} isGenerating={flowState === 'generating'} />}
      {flowState === 'taking' && quiz && <QuizTaker quiz={quiz} onSubmit={handleSubmit} isSubmitting={flowState === 'submitting'} />}
      {flowState === 'results' && quizResults && <QuizResults results={quizResults} onRestart={handleRestart} />}
    </div>
  );
}
