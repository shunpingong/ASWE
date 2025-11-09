import { createFileRoute } from "@tanstack/react-router"
import {
  Box,
  Button,
  Container,
  Heading,
  Text,
  Input,
  Textarea,
  VStack,
  HStack,
  Flex,
  Badge,
  IconButton,
} from "@chakra-ui/react"
import { useState, useEffect } from "react"
import { FiPlus, FiTrash2, FiFileText, FiDownload, FiSave, FiEye, FiX } from "react-icons/fi"
import useCustomToast from "@/hooks/useCustomToast"
import { useQuery } from "@tanstack/react-query"
import { ResumeService } from "@/client"

interface PersonalInfo {
  fullName: string
  email: string
  phone: string
  location: string
  linkedin: string
  website: string
  summary: string
}

interface Experience {
  id: string
  jobTitle: string
  company: string
  location: string
  startDate: string
  endDate: string
  current: boolean
  description: string
}

interface Education {
  id: string
  degree: string
  institution: string
  location: string
  graduationDate: string
  gpa?: string
}

interface Project {
  id: string
  projectTitle: string
  projectLink: string
  projectDetails: string[]
}

interface Skill {
  id: string
  name: string
  level: "beginner" | "intermediate" | "advanced" | "expert"
}

function ResumeBuilderPage() {
  const showToast = useCustomToast()
  const [showPreview, setShowPreview] = useState(false)

  // Theme colors for dark/light mode
  const bgColor = { _light: "white", _dark: "gray.800" }
  const cardBgColor = { _light: "gray.50", _dark: "gray.700" }
  const borderColor = { _light: "gray.200", _dark: "gray.600" }
  const textColor = { _light: "gray.900", _dark: "white" }
  const mutedTextColor = { _light: "gray.600", _dark: "gray.400" }

  const defaultResumeData = {
    personalInfo: {
      fullName: "",
      email: "",
      phone: "",
      location: "",
      linkedin: "",
      website: "",
      summary: ""
    },
    experiences: [],
    education: [],
    skills: [],
    project: []
  }

    
  const {
      data: resumeData,
    } = useQuery({
      queryKey: ["resume"],
      queryFn: async () => {
        const response = await ResumeService.getResume() as any;
        console.log("Resume API response:", response)

        const fields = response.resume_fields ? response.resume_fields : {} 
        console.log("Resume fields: ", fields)
        return {
          personalInfo: fields.personalInfo ? JSON.parse(fields.personalInfo) : defaultResumeData.personalInfo,
          experiences: fields.experiences ? JSON.parse(fields.experiences) : defaultResumeData.experiences,
          education: fields.education ? JSON.parse(fields.education) : defaultResumeData.education,
          skills: fields.skills ? JSON.parse(fields.skills) : defaultResumeData.skills,
          project: fields.project ? JSON.parse(fields.project) : defaultResumeData.project
        }
      },
      placeholderData: defaultResumeData,
    })

  // State for resume data with initial load from localStorage
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>(defaultResumeData.personalInfo)
  const [experiences, setExperiences] = useState<Experience[]>(defaultResumeData.experiences)
  const [education, setEducation] = useState<Education[]>(defaultResumeData.education)
  const [skills, setSkills] = useState<Skill[]>(defaultResumeData.skills)
  const [project, setProject] = useState<Project[]>(defaultResumeData.project)

  // Load data on component mount
  useEffect(() => {
    if (resumeData){
      setPersonalInfo(resumeData.personalInfo)
      setExperiences(resumeData.experiences)
      setEducation(resumeData.education)
      setSkills(resumeData.skills)
      setProject(resumeData.project)
    }

  }, [resumeData])

  // Add new items functions
  const addExperience = () => {
    const newExp: Experience = {
      id: `exp-${Date.now()}`,
      jobTitle: "",
      company: "",
      location: "",
      startDate: "",
      endDate: "",
      current: false,
      description: ""
    }
    setExperiences([...experiences, newExp])
  }

  const addEducation = () => {
    const newEdu: Education = {
      id: `edu-${Date.now()}`,
      degree: "",
      institution: "",
      location: "",
      graduationDate: "",
      gpa: ""
    }
    setEducation([...education, newEdu])
  }

  const addSkill = () => {
    const newSkill: Skill = {
      id: `skill-${Date.now()}`,
      name: "",
      level: "intermediate"
    }
    setSkills([...skills, newSkill])
  }

  const addProject = () => {
    const newProject: Project = {
      id: `project-${Date.now()}`,
      projectTitle: "",
      projectLink: "",
      projectDetails: []
    }
    setProject([...project, newProject])
  }

  const addProjectDetail = (projectId : String) => {
    setProject((prev) =>
      prev.map((proj) =>
        proj.id === projectId
          ? { ...proj, projectDetails: [...proj.projectDetails, ""] }
          : proj
      )
    )
  }

  // Remove items functions
  const removeExperience = (id: string) => {
    setExperiences(experiences.filter(exp => exp.id !== id))
  }

  const removeEducation = (id: string) => {
    setEducation(education.filter(edu => edu.id !== id))
  }

  const removeSkill = (id: string) => {
    setSkills(skills.filter(skill => skill.id !== id))
  }

  const removeProject = (id: string) => {
    setProject(project.filter(project => project.id !== id))
  }

  const removeProjectDetail = (projectId : string, index: number) => {
    setProject((prev) =>
      prev.map((proj) =>
        proj.id === projectId
          ? { ...proj, projectDetails: proj.projectDetails.filter((_, i) => i !== index)}
          : proj
      )
    )
  }

  // Update functions
  const updatePersonalInfo = (field: keyof PersonalInfo, value: string) => {
    setPersonalInfo(prev => ({ ...prev, [field]: value }))
  }

  const updateExperience = (id: string, field: keyof Experience, value: string | boolean) => {
    setExperiences(prev => prev.map(exp => 
      exp.id === id ? { ...exp, [field]: value } : exp
    ))
  }

  const updateEducation = (id: string, field: keyof Education, value: string) => {
    setEducation(prev => prev.map(edu => 
      edu.id === id ? { ...edu, [field]: value } : edu
    ))
  }

  const updateSkill = (id: string, field: keyof Skill, value: string) => {
    setSkills(prev => prev.map(skill => 
      skill.id === id ? { ...skill, [field]: value } : skill
    ))
  }

  const updateProject = (id: string, field: keyof Project, value: string) => {
    setProject(prev => prev.map(project => 
      project.id === id ? { ...project, [field]: value } : project
    ))
  }

  const updateProjectDetail = (projectId : string, index : number, value : string) => {
    setProject((prev) =>
      prev.map((proj) =>
        proj.id === projectId
          ? { ...proj, projectDetails: proj.projectDetails.map((detail, i) => i === index ? value : detail)}
          : proj
      )
    )
  }

  // Action handlers
  const handleSave = async () => {
    try{
     const resumeData = {
      personalInfo: JSON.stringify(personalInfo),      
      experiences: JSON.stringify(experiences),       
      education: JSON.stringify(education),            
      skills: JSON.stringify(skills),                  
      project: JSON.stringify(project),              
      lastUpdated: new Date().toISOString()           
    }

      await ResumeService.createResume({
        requestBody: resumeData as any
      });

      showToast.showSuccessToast("Resume saved successfully!")
    }
    catch(error){
      console.error("Error saving resume: ", error)
      showToast.showErrorToast("Resume save failed!")
    }
  }

  const handleExport = async () => {
    try {
      const resumeHtml = generateResumeHTML()
      
      // Create a new window for PDF generation
      const printWindow = window.open('', '_blank')
      if (!printWindow) {
        showToast.showErrorToast("Please allow popups to export PDF")
        return
      }

      printWindow.document.write(resumeHtml)
      printWindow.document.close()
      
      // Wait for content to load then trigger print
      setTimeout(() => {
        printWindow.print()
        printWindow.close()
      }, 500)
      
      showToast.showSuccessToast("PDF export initiated! Use your browser's print dialog to save as PDF.")
    } catch (error) {
      console.error('Export error:', error)
      showToast.showErrorToast("Failed to export PDF")
    }
  }

  const handlePreview = () => {
    setShowPreview(true)
  }

  const generateResumeHTML = () => {
    return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${personalInfo.fullName || 'Resume'}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 8.5in;
          margin: 0 auto;
          padding: 0.5in;
          background: white;
        }
        .header { text-align: center; margin-bottom: 2rem; border-bottom: 2px solid #2B6CB0; padding-bottom: 1rem; }
        .header h1 { font-size: 2.5rem; font-weight: bold; color: #2B6CB0; margin-bottom: 0.5rem; }
        .header .contact { font-size: 1rem; color: #666; }
        .header .contact span { margin: 0 1rem; }
        .section { margin-bottom: 2rem; }
        .section h2 { 
          font-size: 1.5rem; 
          font-weight: bold; 
          color: #2B6CB0; 
          border-bottom: 1px solid #E2E8F0; 
          padding-bottom: 0.5rem; 
          margin-bottom: 1rem; 
        }
        .summary { font-style: italic; line-height: 1.8; color: #555; }
        .experience-item, .education-item { margin-bottom: 1.5rem; }
        .experience-header, .education-header { 
          display: flex; 
          justify-content: space-between; 
          align-items: flex-start;
          margin-bottom: 0.5rem; 
        }
        .job-title, .degree { font-weight: bold; font-size: 1.1rem; }
        .company, .institution { color: #2B6CB0; font-weight: 600; }
        .date, .location { color: #666; font-size: 0.9rem; }
        .description { margin-top: 0.5rem; line-height: 1.7; }
        .skills-container { display: flex; flex-wrap: wrap; gap: 0.5rem; }
        .skill { 
          background: #EDF2F7; 
          color: #2D3748; 
          padding: 0.25rem 0.75rem; 
          border-radius: 1rem; 
          font-size: 0.875rem;
          border: 1px solid #CBD5E0;
        }
        .skill.intermediate { background: #EBF8FF; color: #2B6CB0; border-color: #90CDF4; }
        .skill.advanced { background: #F0FFF4; color: #38A169; border-color: #9AE6B4; }
        .skill.expert { background: #FAF5FF; color: #805AD5; border-color: #C4B5FD; }
        @media print {
          body { margin: 0; padding: 0.25in; }
          .section { page-break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${personalInfo.fullName || 'Your Name'}</h1>
        <div class="contact">
          ${personalInfo.email ? `<span>📧 ${personalInfo.email}</span>` : ''}
          ${personalInfo.phone ? `<span>📞 ${personalInfo.phone}</span>` : ''}
          ${personalInfo.location ? `<span>📍 ${personalInfo.location}</span>` : ''}
          ${personalInfo.linkedin ? `<span>💼 ${personalInfo.linkedin}</span>` : ''}
          ${personalInfo.website ? `<span>🌐 ${personalInfo.website}</span>` : ''}
        </div>
      </div>

      ${personalInfo.summary ? `
      <div class="section">
        <h2>Professional Summary</h2>
        <div class="summary">${personalInfo.summary}</div>
      </div>
      ` : ''}

      ${experiences.length > 0 ? `
      <div class="section">
        <h2>Work Experience</h2>
        ${experiences.map(exp => `
        <div class="experience-item">
          <div class="experience-header">
            <div>
              <div class="job-title">${exp.jobTitle}</div>
              <div class="company">${exp.company}</div>
            </div>
            <div style="text-align: right;">
              <div class="date">${exp.startDate} - ${exp.current ? 'Present' : exp.endDate}</div>
              <div class="location">${exp.location}</div>
            </div>
          </div>
          ${exp.description ? `<div class="description">${exp.description}</div>` : ''}
        </div>
        `).join('')}
      </div>
      ` : ''}

      ${education.length > 0 ? `
      <div class="section">
        <h2>Education</h2>
        ${education.map(edu => `
        <div class="education-item">
          <div class="education-header">
            <div>
              <div class="degree">${edu.degree}</div>
              <div class="institution">${edu.institution}</div>
            </div>
            <div style="text-align: right;">
              <div class="date">${edu.graduationDate}</div>
              <div class="location">${edu.location}</div>
              ${edu.gpa ? `<div class="date">GPA: ${edu.gpa}</div>` : ''}
            </div>
          </div>
        </div>
        `).join('')}
      </div>
      ` : ''}

      ${skills.length > 0 ? `
      <div class="section">
        <h2>Skills</h2>
        <div class="skills-container">
          ${skills.map(skill => `
          <span class="skill ${skill.level}">${skill.name}</span>
          `).join('')}
        </div>
      </div>
      ` : ''}
    </body>
    </html>
    `
  }

  const getSkillColor = (level: string) => {
    switch (level) {
      case "beginner": return "gray"
      case "intermediate": return "blue"
      case "advanced": return "green"
      case "expert": return "purple"
      default: return "gray"
    }
  }

  return (
    <Container maxW="4xl" py={6}>
      <VStack gap={6} align="stretch">
        {/* Header */}
        <Box textAlign="center">
          <Heading size="2xl" mb={4} color={textColor}>
            <HStack justify="center" gap={3}>
              <FiFileText size={32} />
              <Text>Resume Builder</Text>
            </HStack>
          </Heading>
          <Text fontSize="lg" color={mutedTextColor}>
            Create and customize your professional resume
          </Text>
        </Box>



        {/* Personal Information */}
        <Box bg={cardBgColor} border="1px" borderColor={borderColor} rounded="lg" p={6}>
          <Heading size="md" color={textColor} mb={4}>Personal Information</Heading>
          <VStack gap={4} align="stretch">
            <HStack gap={4}>
              <Box flex="1">
                <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                  Full Name
                </Text>
                <Input
                  value={personalInfo.fullName}
                  onChange={(e) => updatePersonalInfo('fullName', e.target.value)}
                  placeholder="John Doe"
                  bg={bgColor}
                  borderColor={borderColor}
                  color={textColor}
                />
              </Box>
              <Box flex="1">
                <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                  Email
                </Text>
                <Input
                  type="email"
                  value={personalInfo.email}
                  onChange={(e) => updatePersonalInfo('email', e.target.value)}
                  placeholder="john.doe@email.com"
                  bg={bgColor}
                  borderColor={borderColor}
                  color={textColor}
                />
              </Box>
            </HStack>

            <HStack gap={4}>
              <Box flex="1">
                <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                  Phone
                </Text>
                <Input
                  value={personalInfo.phone}
                  onChange={(e) => updatePersonalInfo('phone', e.target.value)}
                  placeholder="+65 9123 4567"
                  bg={bgColor}
                  borderColor={borderColor}
                  color={textColor}
                />
              </Box>
              <Box flex="1">
                <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                  Location
                </Text>
                <Input
                  value={personalInfo.location}
                  onChange={(e) => updatePersonalInfo('location', e.target.value)}
                  placeholder="Singapore"
                  bg={bgColor}
                  borderColor={borderColor}
                  color={textColor}
                />
              </Box>
            </HStack>

            <HStack gap={4}>
              <Box flex="1">
                <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                  LinkedIn
                </Text>
                <Input
                  value={personalInfo.linkedin}
                  onChange={(e) => updatePersonalInfo('linkedin', e.target.value)}
                  placeholder="linkedin.com/in/johndoe"
                  bg={bgColor}
                  borderColor={borderColor}
                  color={textColor}
                />
              </Box>
              <Box flex="1">
                <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                  Website
                </Text>
                <Input
                  value={personalInfo.website}
                  onChange={(e) => updatePersonalInfo('website', e.target.value)}
                  placeholder="johndoe.com"
                  bg={bgColor}
                  borderColor={borderColor}
                  color={textColor}
                />
              </Box>
            </HStack>

            <Box>
              <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                Professional Summary
              </Text>
              <Textarea
                value={personalInfo.summary}
                onChange={(e) => updatePersonalInfo('summary', e.target.value)}
                placeholder="Brief professional summary highlighting your key skills and experience..."
                rows={4}
                bg={bgColor}
                borderColor={borderColor}
                color={textColor}
              />
            </Box>
          </VStack>
        </Box>

        {/* Experience Section */}
        <Box bg={cardBgColor} border="1px" borderColor={borderColor} rounded="lg" p={6}>
          <HStack justify="space-between" mb={4}>
            <Heading size="md" color={textColor}>Work Experience</Heading>
            <Button size="sm" colorScheme="blue" variant="outline" onClick={addExperience}>
              <HStack gap={2}>
                <FiPlus />
                <Text>Add Experience</Text>
              </HStack>
            </Button>
          </HStack>
          <VStack gap={4} align="stretch">
            {experiences.map((exp) => (
              <Box key={exp.id} p={4} bg={bgColor} rounded="lg" border="1px" borderColor={borderColor}>
                <HStack justify="space-between" mb={3}>
                  <Text fontWeight="medium" color={textColor}>Experience</Text>
                  <IconButton
                    aria-label="Remove experience"
                    size="sm"
                    variant="ghost"
                    colorScheme="red"
                    onClick={() => removeExperience(exp.id)}
                  >
                    <FiTrash2 />
                  </IconButton>
                </HStack>
                
                <VStack gap={3} align="stretch">
                  <HStack gap={4}>
                    <Box flex="1">
                      <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                        Job Title
                      </Text>
                      <Input
                        value={exp.jobTitle}
                        onChange={(e) => updateExperience(exp.id, 'jobTitle', e.target.value)}
                        placeholder="Software Developer"
                        size="sm"
                        bg={cardBgColor}
                        borderColor={borderColor}
                        color={textColor}
                      />
                    </Box>
                    <Box flex="1">
                      <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                        Company
                      </Text>
                      <Input
                        value={exp.company}
                        onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                        placeholder="TechCorp Pte Ltd"
                        size="sm"
                        bg={cardBgColor}
                        borderColor={borderColor}
                        color={textColor}
                      />
                    </Box>
                  </HStack>

                  <HStack gap={4}>
                    <Box flex="1">
                      <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                        Location
                      </Text>
                      <Input
                        value={exp.location}
                        onChange={(e) => updateExperience(exp.id, 'location', e.target.value)}
                        placeholder="Singapore"
                        size="sm"
                        bg={cardBgColor}
                        borderColor={borderColor}
                        color={textColor}
                      />
                    </Box>
                    <Box flex="1">
                      <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                        Start Date
                      </Text>
                      <Input
                        type="month"
                        value={exp.startDate}
                        onChange={(e) => updateExperience(exp.id, 'startDate', e.target.value)}
                        size="sm"
                        bg={cardBgColor}
                        borderColor={borderColor}
                        color={textColor}
                      />
                    </Box>
                    <Box flex="1">
                      <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                        End Date
                      </Text>
                      <Input
                        type="month"
                        value={exp.endDate}
                        onChange={(e) => updateExperience(exp.id, 'endDate', e.target.value)}
                        disabled={exp.current}
                        size="sm"
                        bg={cardBgColor}
                        borderColor={borderColor}
                        color={textColor}
                      />
                    </Box>
                  </HStack>

                  <Box>
                    <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                      Description
                    </Text>
                    <Textarea
                      value={exp.description}
                      onChange={(e) => updateExperience(exp.id, 'description', e.target.value)}
                      placeholder="Describe your responsibilities and achievements..."
                      rows={3}
                      size="sm"
                      bg={cardBgColor}
                      borderColor={borderColor}
                      color={textColor}
                    />
                  </Box>
                </VStack>
              </Box>
            ))}
            
            {experiences.length === 0 && (
              <Text color={mutedTextColor} textAlign="center" py={4}>
                No work experience added yet. Click "Add Experience" to get started.
              </Text>
            )}
          </VStack>
        </Box>

        {/* Education Section */}
        <Box bg={cardBgColor} border="1px" borderColor={borderColor} rounded="lg" p={6}>
          <HStack justify="space-between" mb={4}>
            <Heading size="md" color={textColor}>Education</Heading>
            <Button size="sm" colorScheme="blue" variant="outline" onClick={addEducation}>
              <HStack gap={2}>
                <FiPlus />
                <Text>Add Education</Text>
              </HStack>
            </Button>
          </HStack>
          <VStack gap={4} align="stretch">
            {education.map((edu) => (
              <Box key={edu.id} p={4} bg={bgColor} rounded="lg" border="1px" borderColor={borderColor}>
                <HStack justify="space-between" mb={3}>
                  <Text fontWeight="medium" color={textColor}>Education</Text>
                  <IconButton
                    aria-label="Remove education"
                    size="sm"
                    variant="ghost"
                    colorScheme="red"
                    onClick={() => removeEducation(edu.id)}
                  >
                    <FiTrash2 />
                  </IconButton>
                </HStack>
                
                <VStack gap={3} align="stretch">
                  <HStack gap={4}>
                    <Box flex="1">
                      <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                        Degree
                      </Text>
                      <Input
                        value={edu.degree}
                        onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                        placeholder="Bachelor of Computer Science"
                        size="sm"
                        bg={cardBgColor}
                        borderColor={borderColor}
                        color={textColor}
                      />
                    </Box>
                    <Box flex="1">
                      <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                        Institution
                      </Text>
                      <Input
                        value={edu.institution}
                        onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)}
                        placeholder="National University of Singapore"
                        size="sm"
                        bg={cardBgColor}
                        borderColor={borderColor}
                        color={textColor}
                      />
                    </Box>
                  </HStack>

                  <HStack gap={4}>
                    <Box flex="1">
                      <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                        Location
                      </Text>
                      <Input
                        value={edu.location}
                        onChange={(e) => updateEducation(edu.id, 'location', e.target.value)}
                        placeholder="Singapore"
                        size="sm"
                        bg={cardBgColor}
                        borderColor={borderColor}
                        color={textColor}
                      />
                    </Box>
                    <Box flex="1">
                      <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                        Graduation Date
                      </Text>
                      <Input
                        type="month"
                        value={edu.graduationDate}
                        onChange={(e) => updateEducation(edu.id, 'graduationDate', e.target.value)}
                        size="sm"
                        bg={cardBgColor}
                        borderColor={borderColor}
                        color={textColor}
                      />
                    </Box>
                    <Box flex="1">
                      <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                        GPA (Optional)
                      </Text>
                      <Input
                        value={edu.gpa || ""}
                        onChange={(e) => updateEducation(edu.id, 'gpa', e.target.value)}
                        placeholder="3.8/4.0"
                        size="sm"
                        bg={cardBgColor}
                        borderColor={borderColor}
                        color={textColor}
                      />
                    </Box>
                  </HStack>
                </VStack>
              </Box>
            ))}
            
            {education.length === 0 && (
              <Text color={mutedTextColor} textAlign="center" py={4}>
                No education added yet. Click "Add Education" to get started.
              </Text>
            )}
          </VStack>
        </Box>

        {/* Skills Section */}
        <Box bg={cardBgColor} border="1px" borderColor={borderColor} rounded="lg" p={6}>
          <HStack justify="space-between" mb={4}>
            <Heading size="md" color={textColor}>Skills</Heading>
            <Button size="sm" colorScheme="blue" variant="outline" onClick={addSkill}>
              <HStack gap={2}>
                <FiPlus />
                <Text>Add Skill</Text>
              </HStack>
            </Button>
          </HStack>
          <VStack gap={4} align="stretch">
            <Flex wrap="wrap" gap={3}>
              {skills.map((skill) => (
                <Box key={skill.id} p={3} bg={bgColor} rounded="lg" border="1px" borderColor={borderColor}>
                  <HStack gap={2} mb={2}>
                    <Input
                      value={skill.name}
                      onChange={(e) => updateSkill(skill.id, 'name', e.target.value)}
                      placeholder="React"
                      size="sm"
                      width="120px"
                      bg={cardBgColor}
                      borderColor={borderColor}
                      color={textColor}
                    />
                    <select
                      value={skill.level}
                      onChange={(e) => updateSkill(skill.id, 'level', e.target.value)}
                      style={{
                        width: "120px",
                        padding: "6px 8px",
                        fontSize: "14px",
                        borderRadius: "6px",
                        border: "1px solid #E2E8F0",
                        backgroundColor: "white",
                        color: "#1A202C",
                        appearance: "none",
                        backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                        backgroundPosition: "right 8px center",
                        backgroundRepeat: "no-repeat",
                        backgroundSize: "16px"
                      }}
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                      <option value="expert">Expert</option>
                    </select>
                    <IconButton
                      aria-label="Remove skill"
                      size="sm"
                      variant="ghost"
                      colorScheme="red"
                      onClick={() => removeSkill(skill.id)}
                    >
                      <FiTrash2 />
                    </IconButton>
                  </HStack>
                  {skill.name && (
                    <Badge colorScheme={getSkillColor(skill.level)} size="sm">
                      {skill.level}
                    </Badge>
                  )}
                </Box>
              ))}
            </Flex>
            
            {skills.length === 0 && (
              <Text color={mutedTextColor} textAlign="center" py={4}>
                No skills added yet. Click "Add Skill" to get started.
              </Text>
            )}
          </VStack>
        </Box>

        {/* Project Section */}
        <Box bg={cardBgColor} border="1px" borderColor={borderColor} rounded="lg" p={6}>
          <HStack justify="space-between" mb={4}>
            <Heading size="md" color={textColor}>Project</Heading>
            <Button size="sm" colorScheme="blue" variant="outline" onClick={addProject}>
              <HStack gap={2}>
                <FiPlus />
                <Text>Add Project</Text>
              </HStack>
            </Button>
          </HStack>
          <VStack gap={4} align="stretch">
            {project.map((proj) => (
              <Box key={proj.id} p={4} bg={bgColor} rounded="lg" border="1px" borderColor={borderColor}>
                <HStack justify="space-between" mb={3}>
                  <Text fontWeight="medium" color={textColor}>Project</Text>
                  <IconButton
                    aria-label="Remove Project"
                    size="sm"
                    variant="ghost"
                    colorScheme="red"
                    onClick={() => removeProject(proj.id)}
                  >
                    <FiTrash2 />
                  </IconButton>
                </HStack>
                
                <VStack gap={3} align="stretch">
                  <HStack gap={4}>
                    <Box flex="1">
                      <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                        Project Title
                      </Text>
                      <Input
                        value={proj.projectTitle}
                        onChange={(e) => updateProject(proj.id, 'projectTitle', e.target.value)}
                        placeholder="Test App"
                        size="sm"
                        bg={cardBgColor}
                        borderColor={borderColor}
                        color={textColor}
                        mb={1}
                      />
                    </Box>
                  </HStack>

                  <HStack gap={4}>
                    <Box flex="1">
                      <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>
                        Link to Project (Optional)
                      </Text>
                      <Input
                        value={proj.projectLink || ""}
                        onChange={(e) => updateProject(proj.id, 'projectLink', e.target.value)}
                        placeholder="Test.com"
                        size="sm"
                        bg={cardBgColor}
                        borderColor={borderColor}
                        color={textColor}
                      />
                    </Box>
                  </HStack>
                </VStack>

                <VStack gap={3} align="stretch">
                  {proj.projectDetails.map((detail, index) => (
                    <Box key={index}>
                      <HStack justify="space-between" mb={3}>
                        <Text fontSize="sm" fontWeight="medium" mb={1} color={textColor}>Detail</Text>
                        <IconButton
                          aria-label="Remove Project Detail"
                          size="sm"
                          variant="ghost"
                          colorScheme="red"
                          onClick={() => removeProjectDetail(proj.id, index)}
                        >
                          <FiTrash2 />
                        </IconButton>
                      </HStack>
                      <Textarea
                        value={detail}
                        onChange={(e) => updateProjectDetail(proj.id, index, e.target.value)}
                        placeholder="ahh the pepeloni, pepeloni. you know the pepeloni? the nooo one. i always, i always order the, the domino. domino pepeloni and without pepeloni. i always order the pepeloni and without pepeloni. pepeloni! i like pepeloni, yeah. i always, i always order the, the cheese- cheese pan. ahh how can i explain? i can explain by my drawing! i always order like the cheese pan that it has cheese on here, this part, the ear. ear of pizza. and then, i order- wh- when i order pepeloni, the ear- it always have a pepeloni on h- on a top, but i pick up these... away! cause i don't eat it. and then i eat the cheese pan pizza. okay? you understand? understandable! pepeloni! yes."
                        rows={3}
                        size="sm"
                        bg={cardBgColor}
                        borderColor={borderColor}
                        color={textColor}
                      />
                    </Box>
                  ))}

                  <Button
                    size="sm"
                    variant="outline"
                    colorScheme="blue"
                    onClick={() => addProjectDetail(proj.id)}
                    mt={1}
                  >
                    Add Project Detail
                  </Button>
                </VStack>

                {proj.projectDetails.length === 0 && (
                  <Text color={mutedTextColor} textAlign="center" py={4}>
                    No project details added yet. Click "Add Project Details" to get started.
                  </Text>
                )}

              </Box>
            ))}
            
            {project.length === 0 && (
              <Text color={mutedTextColor} textAlign="center" py={4}>
                No projects added yet. Click "Add Project" to get started.
              </Text>
            )}
          </VStack>
        </Box>

        {/* Bottom Action Buttons */}
        <HStack justify="center" gap={4} pt={4}>
          <Button colorScheme="blue" size="lg" onClick={handleSave}>
            <HStack gap={2}>
              <FiSave />
              <Text>Save Resume</Text>
            </HStack>
          </Button>
          <Button variant="outline" size="lg" onClick={handlePreview}>
            <HStack gap={2}>
              <FiEye />
              <Text>Preview PDF</Text>
            </HStack>
          </Button>
          <Button variant="outline" size="lg" onClick={handleExport}>
            <HStack gap={2}>
              <FiDownload />
              <Text>Export PDF</Text>
            </HStack>
          </Button>
        </HStack>
      </VStack>

      {/* Preview Modal */}
      {showPreview && (
        <Box
          position="fixed"
          top={0}
          left={0}
          right={0}
          bottom={0}
          bg="blackAlpha.700"
          zIndex={9999}
          display="flex"
          alignItems="center"
          justifyContent="center"
          p={4}
        >
          <Box
            bg="white"
            borderRadius="lg"
            maxW="90vw"
            maxH="90vh"
            overflow="hidden"
            boxShadow="2xl"
          >
            <HStack
              justify="space-between"
              p={4}
              borderBottom="1px"
              borderColor="gray.200"
              bg="gray.50"
            >
              <Heading size="md" color="gray.800">Resume Preview</Heading>
              <HStack gap={2}>
                <Button
                  colorScheme="blue"
                  onClick={handleExport}
                  size="sm"
                >
                  <HStack gap={2}>
                    <FiDownload />
                    <Text>Export PDF</Text>
                  </HStack>
                </Button>
                <IconButton
                  aria-label="Close preview"
                  onClick={() => setShowPreview(false)}
                  size="sm"
                  variant="ghost"
                >
                  <FiX />
                </IconButton>
              </HStack>
            </HStack>
            <Box
              p={6}
              overflow="auto"
              maxH="80vh"
              bg="gray.100"
            >
              <Box
                bg="white"
                color="black"
                p={8}
                minH="11in"
                w="8.5in"
                mx="auto"
                boxShadow="lg"
                fontFamily="system-ui, -apple-system, sans-serif"
                fontSize="14px"
                lineHeight="1.6"
              >
                {/* Header */}
                <Box textAlign="center" mb={8} borderBottom="2px solid #2B6CB0" pb={4}>
                  <Heading size="2xl" color="#2B6CB0" mb={2}>
                    {personalInfo.fullName || 'Your Name'}
                  </Heading>
                  <HStack justify="center" gap={4} flexWrap="wrap" fontSize="sm" color="gray.600">
                    {personalInfo.email && <Text>📧 {personalInfo.email}</Text>}
                    {personalInfo.phone && <Text>📞 {personalInfo.phone}</Text>}
                    {personalInfo.location && <Text>📍 {personalInfo.location}</Text>}
                    {personalInfo.linkedin && <Text>💼 {personalInfo.linkedin}</Text>}
                    {personalInfo.website && <Text>🌐 {personalInfo.website}</Text>}
                  </HStack>
                </Box>

                {/* Summary */}
                {personalInfo.summary && (
                  <Box mb={6}>
                    <Heading size="lg" color="#2B6CB0" borderBottom="1px solid #E2E8F0" pb={2} mb={4}>
                      Professional Summary
                    </Heading>
                    <Text fontStyle="italic" color="gray.600" lineHeight="1.8">
                      {personalInfo.summary}
                    </Text>
                  </Box>
                )}

                {/* Experience */}
                {experiences.length > 0 && (
                  <Box mb={6}>
                    <Heading size="lg" color="#2B6CB0" borderBottom="1px solid #E2E8F0" pb={2} mb={4}>
                      Work Experience
                    </Heading>
                    {experiences.map((exp, index) => (
                      <Box key={index} mb={6}>
                        <HStack justify="space-between" align="flex-start" mb={2}>
                          <VStack align="flex-start" gap={1}>
                            <Text fontWeight="bold" fontSize="lg">{exp.jobTitle}</Text>
                            <Text color="#2B6CB0" fontWeight="600">{exp.company}</Text>
                          </VStack>
                          <VStack align="flex-end" gap={1}>
                            <Text fontSize="sm" color="gray.600">
                              {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                            </Text>
                            <Text fontSize="sm" color="gray.600">{exp.location}</Text>
                          </VStack>
                        </HStack>
                        {exp.description && (
                          <Text mt={2} lineHeight="1.7">{exp.description}</Text>
                        )}
                      </Box>
                    ))}
                  </Box>
                )}

                {/* Education */}
                {education.length > 0 && (
                  <Box mb={6}>
                    <Heading size="lg" color="#2B6CB0" borderBottom="1px solid #E2E8F0" pb={2} mb={4}>
                      Education
                    </Heading>
                    {education.map((edu, index) => (
                      <Box key={index} mb={4}>
                        <HStack justify="space-between" align="flex-start">
                          <VStack align="flex-start" gap={1}>
                            <Text fontWeight="bold" fontSize="lg">{edu.degree}</Text>
                            <Text color="#2B6CB0" fontWeight="600">{edu.institution}</Text>
                          </VStack>
                          <VStack align="flex-end" gap={1}>
                            <Text fontSize="sm" color="gray.600">{edu.graduationDate}</Text>
                            <Text fontSize="sm" color="gray.600">{edu.location}</Text>
                            {edu.gpa && <Text fontSize="sm" color="gray.600">GPA: {edu.gpa}</Text>}
                          </VStack>
                        </HStack>
                      </Box>
                    ))}
                  </Box>
                )}

                {/* Skills */}
                {skills.length > 0 && (
                  <Box>
                    <Heading size="lg" color="#2B6CB0" borderBottom="1px solid #E2E8F0" pb={2} mb={4}>
                      Skills
                    </Heading>
                    <Flex wrap="wrap" gap={2}>
                      {skills.map((skill, index) => (
                        <Badge
                          key={index}
                          colorScheme={getSkillColor(skill.level)}
                          px={3}
                          py={1}
                          borderRadius="full"
                        >
                          {skill.name}
                        </Badge>
                      ))}
                    </Flex>
                  </Box>
                )}

                {/* Project */}
                {project.length > 0 && (
                  <Box mb={6}>
                    <Heading size="lg" color="#2B6CB0" borderBottom="1px solid #E2E8F0" pb={2} mb={4}>
                      Projects
                    </Heading>
                    {project.map((proj, index) => (
                      <Box key={index} mb={4}>
                        <HStack justify="space-between" align="flex-start">
                          <VStack align="flex-start" gap={1}>
                            <Text fontWeight="bold" fontSize="lg">{proj.projectTitle}</Text>
                            <Text color="#2B6CB0" fontWeight="600">{proj.projectLink}</Text>
                          </VStack>
                        </HStack>

                        {proj.projectDetails.map((detail) => (
                          <Text mt={2} lineHeight="1.7">{detail}</Text>
                        ))}

                      </Box>
                    ))}
                  </Box>
                )}


              </Box>
            </Box>
          </Box>
        </Box>
      )}
    </Container>
  )
}

export const Route = createFileRoute("/_layout/resume-builder")({
  component: ResumeBuilderPage,
})