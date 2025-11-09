import { createFileRoute } from "@tanstack/react-router";

import { ResumeService } from "@/client";
import { Box, Button, Container, Heading, Text, Textarea, Badge, VStack, HStack } from "@chakra-ui/react";
import { useState, useRef } from "react";
import { FiUpload, FiFileText, FiImage, FiZap } from "react-icons/fi";
import useCustomToast from "@/hooks/useCustomToast";

export const Route = createFileRoute("/_layout/job-suitability")({
  component: AIRecommendationsPage,
})

interface UploadedFile {
  id: string
  name: string
  type: 'pdf' | 'image' | 'text'
  content: string
  size: string
  originalFile?: File
}

interface JobSuitabilitySummary {
  overallScore: number
  strengths: string[]
  improvementAreas: string[]
  recommendedJobTypes: string[]
  skillGaps: string[]
  careerAdvice: string[]
}

function AIRecommendationsPage() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [textInput, setTextInput] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [summary, setSummary] = useState<JobSuitabilitySummary | null>(null)
  const [hasAnalyzed, setHasAnalyzed] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const showToast = useCustomToast()

  // Theme colors for dark/light mode
  const bgColor = { _light: "white", _dark: "gray.800" }
  const cardBgColor = { _light: "gray.50", _dark: "gray.700" }
  const borderColor = { _light: "gray.200", _dark: "gray.600" }
  const textColor = { _light: "gray.900", _dark: "white" }
  const mutedTextColor = { _light: "gray.600", _dark: "gray.400" }
  const successBgColor = { _light: "green.50", _dark: "green.900" }

  const mockSummary: JobSuitabilitySummary = {
    overallScore: 85,
    strengths: [
      "Strong technical skills in React and JavaScript",
      "Good problem-solving abilities",
      "Experience with modern development tools",
      "Adaptable to new technologies",
      "Strong communication skills"
    ],
    improvementAreas: [
      "Backend development experience could be expanded",
      "Cloud platform knowledge needs improvement",
      "Project management skills could be developed",
      "Data analysis capabilities need strengthening"
    ],
    recommendedJobTypes: [
      "Frontend Developer",
      "Full Stack Developer (Junior to Mid-level)",
      "UI/UX Developer",
      "React Developer",
      "JavaScript Developer"
    ],
    skillGaps: [
      "Node.js for backend development",
      "AWS/Azure cloud platforms",
      "Database management (SQL/NoSQL)",
      "DevOps and CI/CD pipelines",
      "Testing frameworks and methodologies"
    ],
    careerAdvice: [
      "Focus on learning backend technologies to become a full-stack developer",
      "Consider obtaining cloud certifications (AWS/Azure)",
      "Build a portfolio of diverse projects showcasing different skills",
      "Contribute to open-source projects to gain experience",
      "Consider pursuing leadership or project management training"
    ]
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files) return

    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        let content = e.target?.result as string
        
        // extract the actual text content
        if (file.type.includes('text') || file.name.endsWith('.txt')) {
        } else if (file.type.includes('image')) {
          content = `[Image file: ${file.name} - Content analysis would require OCR processing]`
        } else {
          content = `[${file.type || 'Unknown'} file: ${file.name} - Content extraction would require specialized processing]`
        }

        const newFile: UploadedFile = {
          id: `file-${Date.now()}-${Math.random()}`,
          name: file.name,
          type: file.type.includes('image') ? 'image' : file.type.includes('pdf') ? 'pdf' : 'text',
          content: content,
          size: `${(file.size / 1024).toFixed(1)} KB`,
          originalFile: file
        }
        setUploadedFiles(prev => [...prev, newFile])
      }
      
      reader.onerror = () => {
        showToast.showErrorToast(`Failed to read file: ${file.name}`)
      }
      
      if (file.type.includes('text') || file.name.endsWith('.txt')) {
        reader.readAsText(file)
      } else {
        reader.readAsDataURL(file)
      }
    })

    showToast.showSuccessToast(`Files uploaded successfully: ${files.length} file(s) ready for analysis`)
  }

  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId))
  }

  const createFileFromUploadedFile = async (fileData: UploadedFile): Promise<File> => {
    if (fileData.originalFile) {
      return fileData.originalFile;
    }
    
    let fileBlob: File;
    
    if (fileData.type === 'text') {
      fileBlob = new File([fileData.content], fileData.name, { type: 'text/plain' });
    } else if (fileData.type === 'pdf' && fileData.content.startsWith('data:')) {
      // Convert base64 to blob for PDFs
      const response = await fetch(fileData.content);
      const blob = await response.blob();
      fileBlob = new File([blob], fileData.name, { type: 'application/pdf' });
    } else if (fileData.type === 'image' && fileData.content.startsWith('data:')) {
      // Convert base64 to blob for images
      const response = await fetch(fileData.content);
      const blob = await response.blob();
      fileBlob = new File([blob], fileData.name, { type: blob.type });
    } else {
      fileBlob = new File([fileData.content], fileData.name, { type: 'text/plain' });
    }
    
    return fileBlob;
  }

  const analyzeProfile = async () => {
    if (uploadedFiles.length === 0 && !textInput.trim()) {
      showToast.showErrorToast("No input provided. Please upload files or enter text for analysis");
      return;
    }

    setIsAnalyzing(true);
    
    try {
      const result = await ResumeService.analyzeProfileSuitability({ 
        formData: {
          file: uploadedFiles.length > 0 ? (uploadedFiles[0].originalFile || await createFileFromUploadedFile(uploadedFiles[0])) : undefined,
          profile_content: textInput.trim() || undefined
        }
      }) as { analysis: any };
      
      let analysisData: JobSuitabilitySummary;
      try {
        analysisData = typeof result.analysis === 'string' 
          ? JSON.parse(result.analysis) 
          : result.analysis;
          
        // Validate the structure
        if (!analysisData || typeof analysisData.overallScore !== 'number') {
          throw new Error('Invalid analysis data structure');
        }
      } catch (parseError) {
        analysisData = mockSummary;
        showToast.showErrorToast("Analysis completed but with formatting issues. Showing sample results.");
      }

      setSummary(analysisData);
      setHasAnalyzed(true);
      showToast.showSuccessToast("Profile analysis complete! Your job suitability summary is ready.");
      
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 500);
      
    } catch (error) {
      showToast.showErrorToast("Failed to analyze profile. Please try again.");
      
      setSummary(mockSummary);
      setHasAnalyzed(true);
    } finally {
      setIsAnalyzing(false);
    }
  }

  const getScoreColor = (score: number): string => {
    if (score >= 80) return "green"
    if (score >= 60) return "blue"
    if (score >= 40) return "yellow"
    return "red"
  }

  return (
    <Container maxW="4xl" py={6}>
      <VStack gap={6} align="stretch">
        {/* Header */}
        <Box textAlign="center">
          <Heading size="2xl" mb={4} color={textColor}>
            <HStack justify="center" gap={3}>
              <FiZap size={32} />
              <Text>AI Job Suitability Analyzer</Text>
            </HStack>
          </Heading>
          <Text fontSize="lg" color={mutedTextColor}>
            Upload your resume or portfolio to get personalized insights about your job market suitability
          </Text>
        </Box>

          {/* Upload Section */}
          <Box bg={cardBgColor} p={6} rounded="lg" border="1px" borderColor={borderColor}>
            <VStack gap={4} align="stretch">
              <Heading size="md" color={textColor}>Upload Your Profile</Heading>
              
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                style={{ display: 'none' }}
                multiple
                accept=".pdf,.doc,.docx,.txt,image/*"
              />
              
              <HStack gap={3}>
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  colorScheme="blue"
                  variant="outline"
                >
                  <FiUpload style={{ marginRight: '8px' }} />
                  Upload Resume/Portfolio
                </Button>
                <Text fontSize="sm" color={mutedTextColor}>
                  PDF, DOC, TXT, or Images accepted
                </Text>
              </HStack>

              {/* Uploaded Files Display */}
              {uploadedFiles.length > 0 && (
                <Box>
                  <Text fontWeight="medium" mb={2} color={textColor}>
                    Uploaded Files:
                  </Text>
                  <VStack gap={2} align="stretch">
                    {uploadedFiles.map((file) => (
                      <HStack
                        key={file.id}
                        p={3}
                        bg={bgColor}
                        rounded="md"
                        border="1px"
                        borderColor={borderColor}
                        justify="space-between"
                      >
                        <HStack gap={2}>
                          {file.type === 'pdf' && <FiFileText />}
                          {file.type === 'image' && <FiImage />}
                          {file.type === 'text' && <FiFileText />}
                          <VStack align="start" gap={0}>
                            <Text fontSize="sm" fontWeight="medium" color={textColor}>
                              {file.name}
                            </Text>
                            <Text fontSize="xs" color={mutedTextColor}>
                              {file.size}
                            </Text>
                          </VStack>
                        </HStack>
                        <Button
                          size="sm"
                          variant="ghost"
                          colorScheme="red"
                          onClick={() => removeFile(file.id)}
                        >
                          Remove
                        </Button>
                      </HStack>
                    ))}
                  </VStack>
                </Box>
              )}

              {/* Text Input */}
              <Box>
                <Text fontWeight="medium" mb={2} color={textColor}>
                  Or paste your profile information:
                </Text>
                <Textarea
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Paste your resume content, skills, experience, or career goals here..."
                  rows={6}
                  bg={bgColor}
                  borderColor={borderColor}
                  color={textColor}
                />
              </Box>

              {/* Analyze Button */}
              <Button
                onClick={analyzeProfile}
                colorScheme="blue"
                size="lg"
                loading={isAnalyzing}
                loadingText="Analyzing..."
                disabled={uploadedFiles.length === 0 && !textInput.trim()}
              >
                {!isAnalyzing && (
                  <>
                    <FiZap style={{ marginRight: '8px' }} />
                    Analyze My Profile
                  </>
                )}
              </Button>
            </VStack>
          </Box>

          {/* Results Section */}
          {hasAnalyzed && summary && (
            <Box 
              ref={resultsRef} 
              bg={cardBgColor} 
              rounded="lg" 
              border="1px" 
              borderColor={borderColor}
              mb={8}
            >
              {/* Header - Fixed */}
              <Box p={6} pb={4} borderBottom="1px" borderColor={borderColor}>
                <Heading size="lg" color={textColor}>
                  Your Job Suitability Summary
                </Heading>
                
                {/* Overall Score - Prominent Display */}
                <Box textAlign="center" p={4} bg={successBgColor} rounded="lg" mt={4}>
                  <Heading size="xl" color={textColor}>
                    Overall Score: 
                    <Badge ml={2} colorScheme={getScoreColor(summary.overallScore)} fontSize="xl">
                      {summary.overallScore}/100
                    </Badge>
                  </Heading>
                </Box>
              </Box>

              {/* Content */}
              <Box p={6} pt={4}>
                <VStack gap={8} align="stretch">
                  {/* Strengths */}
                  <Box p={4} bg={successBgColor} rounded="lg" border="1px" borderColor="green.200">
                    <Heading size="md" mb={4} color="green.600">
                      💪 Your Strengths
                    </Heading>
                    <VStack gap={3} align="stretch">
                      {summary.strengths.map((strength, index) => (
                        <Box key={index} p={3} bg={bgColor} rounded="md" border="1px" borderColor={borderColor}>
                          <Text color={textColor} fontSize="sm">
                            ✓ {strength}
                          </Text>
                        </Box>
                      ))}
                    </VStack>
                  </Box>

                  {/* Recommended Job Types */}
                  <Box p={4} bg={{ _light: "blue.50", _dark: "blue.900" }} rounded="lg" border="1px" borderColor="blue.200">
                    <Heading size="md" mb={4} color="blue.600">
                      🎯 Recommended Job Types
                    </Heading>
                    <HStack wrap="wrap" gap={3}>
                      {summary.recommendedJobTypes.map((jobType, index) => (
                        <Badge key={index} colorScheme="blue" p={3} fontSize="sm" rounded="lg">
                          {jobType}
                        </Badge>
                      ))}
                    </HStack>
                  </Box>

                  {/* Improvement Areas */}
                  <Box p={4} bg={{ _light: "orange.50", _dark: "orange.900" }} rounded="lg" border="1px" borderColor="orange.200">
                    <Heading size="md" mb={4} color="orange.600">
                      📈 Areas for Improvement
                    </Heading>
                    <VStack gap={3} align="stretch">
                      {summary.improvementAreas.map((area, index) => (
                        <Box key={index} p={3} bg={bgColor} rounded="md" border="1px" borderColor={borderColor}>
                          <Text color={textColor} fontSize="sm">
                            • {area}
                          </Text>
                        </Box>
                      ))}
                    </VStack>
                  </Box>

                  {/* Skill Gaps */}
                  <Box p={4} bg={{ _light: "red.50", _dark: "red.900" }} rounded="lg" border="1px" borderColor="red.200">
                    <Heading size="md" mb={4} color="red.600">
                      🔧 Skill Gaps to Address
                    </Heading>
                    <HStack wrap="wrap" gap={3}>
                      {summary.skillGaps.map((skill, index) => (
                        <Badge key={index} colorScheme="red" variant="outline" p={3} fontSize="sm" rounded="lg">
                          {skill}
                        </Badge>
                      ))}
                    </HStack>
                  </Box>

                  {/* Career Advice */}
                  <Box p={4} bg={{ _light: "purple.50", _dark: "purple.900" }} rounded="lg" border="1px" borderColor="purple.200">
                    <Heading size="md" mb={4} color="purple.600">
                      🚀 Career Development Advice
                    </Heading>
                    <VStack gap={3} align="stretch">
                      {summary.careerAdvice.map((advice, index) => (
                        <Box key={index} p={3} bg={bgColor} rounded="md" border="1px" borderColor={borderColor}>
                          <Text color={textColor} fontSize="sm">
                            💡 {advice}
                          </Text>
                        </Box>
                      ))}
                    </VStack>
                  </Box>
                </VStack>
              </Box>
            </Box>
          )}
        </VStack>
      </Container>
  )
}

export default AIRecommendationsPage