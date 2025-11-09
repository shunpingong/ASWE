import {
  Box,
  Button,
  Container,
  Flex,
  Heading,
  Input,
  Table,
  Text,
} from "@chakra-ui/react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { FiX, FiMapPin, FiDollarSign, FiCalendar, FiHome, FiBookmark, FiHeart, FiEye, FiChevronLeft, FiChevronRight, FiBriefcase, FiChevronDown, FiChevronUp } from "react-icons/fi"
import { z } from "zod"
import { useState, useEffect } from "react"

import { JobsService } from "@/client"
import { useNotifications } from "@/hooks/useNotifications"

// Collapsible Job Description Component
interface JobDescriptionSectionProps {
  title: string
  content: string
  bgColor: any
  borderColor: any
  textColor: any
  mutedTextColor: any
  isAiSummary?: boolean
}

const JobDescriptionSection: React.FC<JobDescriptionSectionProps> = ({
  title,
  content,
  bgColor,
  borderColor,
  textColor,
  mutedTextColor,
  isAiSummary = false
}) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const maxLength = 300 // Character limit before collapsing
  const shouldCollapse = content.length > maxLength
  const displayContent = shouldCollapse && !isExpanded 
    ? content.substring(0, maxLength) + "..." 
    : content

  // Format the content with better typography
  const formatContent = (text: string) => {
    // Split by periods to create paragraphs for better readability
    const sentences = text.split('. ')
    if (sentences.length <= 2) {
      return text
    }
    
    // Group sentences into paragraphs (every 2-3 sentences)
    const paragraphs = []
    for (let i = 0; i < sentences.length; i += 2) {
      const paragraph = sentences.slice(i, i + 2).join('. ')
      if (paragraph.trim()) {
        paragraphs.push(paragraph + (i + 2 < sentences.length ? '.' : ''))
      }
    }
    
    return paragraphs
  }

  const formattedContent = formatContent(displayContent)
  const isMultipleParagraphs = Array.isArray(formattedContent)

  return (
    <>
      <Text fontSize="sm" color={mutedTextColor} fontWeight="medium" mb={2}>
        {isAiSummary && "🤖 "}{title}
      </Text>
      
      <Box 
        p={5} 
        bg={bgColor} 
        borderRadius="lg" 
        border="1px solid" 
        borderColor={borderColor}
        boxShadow="sm"
        transition="all 0.2s"
        _hover={{ 
          boxShadow: "md",
          borderColor: isAiSummary ? "purple.300" : borderColor
        }}
      >
        <Box
          maxHeight={shouldCollapse && !isExpanded ? "150px" : "none"}
          overflow="hidden"
          transition="all 0.3s ease"
        >
          {isMultipleParagraphs ? (
            <Box>
              {formattedContent.map((paragraph: string, index: number) => (
                <Text 
                  key={index}
                  color={textColor} 
                  lineHeight="1.7"
                  fontSize="sm"
                  mb={index < formattedContent.length - 1 ? 4 : 0}
                  textAlign="justify"
                >
                  {paragraph}
                </Text>
              ))}
            </Box>
          ) : (
            <Text 
              color={textColor} 
              lineHeight="1.7"
              fontSize="sm"
              textAlign="justify"
            >
              {formattedContent}
            </Text>
          )}
        </Box>
        
        {shouldCollapse && !isExpanded && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsExpanded(true)}
            color={isAiSummary ? "purple.500" : "blue.500"}
            mt={3}
            fontSize="xs"
            h="auto"
            p={2}
          >
            <FiChevronDown size={12} />
            <Text ml={1}>Read Full {title}</Text>
          </Button>
        )}
        
        {shouldCollapse && isExpanded && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsExpanded(false)}
            color={isAiSummary ? "purple.500" : "blue.500"}
            mt={3}
            fontSize="xs"
            h="auto"
            p={2}
          >
            <FiChevronUp size={12} />
            <Text ml={1}>Collapse {title}</Text>
          </Button>
        )}
      </Box>
    </>
  )
}

// Job categories
const jobCategories = {
  technology: { color: "blue", label: "Technology" },
  accounting: { color: "green", label: "Accounting" },
  others: { color: "gray", label: "Others" },
  banking: { color: "purple", label: "Banking" },
  hr: { color: "orange", label: "HR" },
}

// Function to map various job category 
const mapJobCategory = (category: string | null | undefined): string => {
  if (!category || category === "NA") return "others"
  
  const lowerCategory = category.toLowerCase().trim()
  
  // Technology mappings
  if (lowerCategory.includes("tech")) {
    return "technology"
  }
  
  // Accounting mappings
  if (lowerCategory.includes("account")) {
    return "accounting"
  }
  
  // Banking mappings
  if (lowerCategory.includes("bank")) {
    return "banking"
  }
  
  // HR mappings
  if (lowerCategory.includes("hr")) {
    return "hr"
  }
  
  return "others"
}

// Sample job titles and descriptions for demo
const sampleJobs = [
  {
    title: "Senior Software Engineer",
    description: "Join our dynamic engineering team to build scalable web applications using cutting-edge technologies including React, Node.js, TypeScript, and cloud platforms like AWS and Azure. We're seeking a passionate developer who thrives on solving complex technical challenges and implementing innovative solutions. You'll be responsible for architecting robust systems, mentoring junior developers, leading code reviews, and driving technical decisions that impact millions of users. Our tech stack includes microservices architecture, containerization with Docker and Kubernetes, CI/CD pipelines, and modern testing frameworks. The ideal candidate should have 5+ years of experience in full-stack development, strong problem-solving skills, and a commitment to writing clean, maintainable code. We offer a collaborative environment where your ideas are valued and your career growth is prioritized.",
    aiSummary: "🎯 Perfect for: Experienced developers seeking technical leadership opportunities at a fast-growing company. This role offers excellent career progression, competitive compensation, and the chance to work with modern tech stack. Strong emphasis on mentorship and technical innovation makes it ideal for senior engineers looking to make significant impact.",
    category: "engineering",
    company: "TechCorp",
    location: "San Francisco",
    salary: "$120K - $180K",
    platform: "Indeed",
    url: "https://indeed.com/job/123"
  },
  {
    title: "UX/UI Designer",
    description: "Create beautiful, intuitive, and user-centered experiences for our digital products across web and mobile platforms. As a key member of our design team, you'll collaborate closely with product managers, engineers, and stakeholders to translate complex requirements into elegant, accessible designs. Your responsibilities include conducting user research, creating wireframes and prototypes, developing design systems, and ensuring consistent brand experience across all touchpoints. We're looking for someone with expertise in Figma, Sketch, Adobe Creative Suite, and prototyping tools. Knowledge of HTML/CSS and design handoff processes is highly valued. You'll have the opportunity to work on diverse projects ranging from B2B enterprise applications to consumer-facing mobile apps, with a focus on data-driven design decisions and continuous improvement based on user feedback.",
    aiSummary: "✨ Great match for: Creative professionals who want to blend artistic vision with user psychology. This remote-friendly position offers flexibility, diverse project exposure, and strong collaboration with cross-functional teams. Excellent opportunity to build a comprehensive design portfolio while working with modern design tools and methodologies.",
    category: "design",
    company: "InnovateLab",
    location: "Remote",
    salary: "$80K - $120K",
    platform: "LinkedIn",
    url: "https://linkedin.com/jobs/456"
  },
  {
    title: "Marketing Manager",
    description: "Lead comprehensive marketing initiatives and develop data-driven strategies to accelerate user acquisition, engagement, and retention. This role encompasses digital marketing campaign management, content strategy development, brand positioning, and performance analytics across multiple channels including social media, email, SEO/SEM, and paid advertising. You'll manage marketing budgets, coordinate with external agencies, analyze customer insights, and optimize conversion funnels. The ideal candidate should have 3-5 years of marketing experience, proficiency in Google Analytics, HubSpot, and marketing automation tools. Strong analytical skills, creative thinking, and the ability to translate data insights into actionable strategies are essential. You'll work in a fast-paced environment where measurable results and ROI optimization are key success metrics.",
    aiSummary: "📈 Ideal for: Marketing professionals seeking strategic leadership roles with significant autonomy. This position combines creative and analytical aspects, offering exposure to cutting-edge marketing technologies and methodologies. Great opportunity to drive meaningful business growth while building expertise in digital marketing trends.",
    category: "marketing",
    company: "Digital Solutions",
    location: "New York",
    salary: "$75K - $110K",
    platform: "JobStreet",
    url: "https://jobstreet.com/job/789"
  },
  {
    title: "Sales Representative",
    description: "Drive revenue growth by building and maintaining strong relationships with potential and existing clients in the B2B technology sector. This consultative sales role involves identifying prospects, conducting product demonstrations, negotiating contracts, and closing deals while providing exceptional customer service throughout the sales cycle. You'll be responsible for managing a sales pipeline, meeting monthly and quarterly targets, attending industry events, and collaborating with marketing and customer success teams. The position requires excellent communication skills, resilience, strategic thinking, and proficiency in CRM systems like Salesforce. We provide comprehensive sales training, ongoing professional development, and clear advancement opportunities into senior sales or management roles. Success in this role leads to significant earning potential through our competitive commission structure.",
    aiSummary: "💼 Perfect for: Ambitious sales professionals who thrive in relationship-building and enjoy the satisfaction of closing deals. This role offers strong earning potential, professional development opportunities, and clear career progression paths. Excellent fit for those who want to combine technical product knowledge with sales expertise.",
    category: "sales",
    company: "StartupXYZ",
    location: "Austin",
    salary: "$60K - $100K"
  },
  {
    title: "Frontend Developer",
    description: "Build responsive, interactive, and performant user interfaces using modern JavaScript frameworks and libraries including React, Vue.js, and Angular. You'll be responsible for translating design mockups into pixel-perfect, accessible web applications while ensuring optimal performance across devices and browsers. This role involves implementing complex UI components, integrating with RESTful APIs and GraphQL endpoints, optimizing bundle sizes, and maintaining code quality through testing and code reviews. We're seeking someone with strong expertise in HTML5, CSS3, JavaScript ES6+, responsive design principles, and modern build tools like Webpack and Vite. Knowledge of TypeScript, state management libraries (Redux, Zustand), and testing frameworks (Jest, Cypress) is highly desirable. You'll work in an agile environment with opportunities to influence technical decisions and contribute to our component library and design system.",
    aiSummary: "🚀 Great for: Frontend specialists who love crafting exceptional user experiences with modern technologies. This remote position offers flexibility, exposure to diverse projects, and opportunities to work with cutting-edge frontend tools. Perfect for developers passionate about clean code, performance optimization, and staying current with frontend trends.",
    category: "engineering",
    company: "WebWorks",
    location: "Remote",
    salary: "$90K - $140K"
  },
  {
    title: "Graphic Designer",
    description: "Create compelling visual content for comprehensive marketing campaigns, social media platforms, brand materials, and digital advertising initiatives. As part of our creative team, you'll develop brand guidelines, design marketing collateral, create social media graphics, and produce visual assets for website and mobile applications. This role requires proficiency in Adobe Creative Suite (Photoshop, Illustrator, InDesign), understanding of typography, color theory, and layout principles. You'll collaborate with marketing, content, and web development teams to ensure visual consistency across all brand touchpoints. The position involves managing multiple projects simultaneously, presenting design concepts to stakeholders, and iterating based on feedback. We're looking for someone with a strong portfolio demonstrating versatility in print and digital design, along with knowledge of current design trends and best practices.",
    aiSummary: "🎨 Ideal for: Creative professionals who want to make visual impact across multiple marketing channels. This role offers diverse project exposure, creative freedom, and opportunity to shape brand identity. Great for designers looking to expand their portfolio while working with modern design tools and collaborative teams.",
    category: "design",
    company: "CreativeStudio",
    location: "Los Angeles",
    salary: "$55K - $85K"
  },
  {
    title: "DevOps Engineer",
    description: "Manage and optimize cloud infrastructure, deployment pipelines, and development workflows to ensure reliable, scalable, and secure software delivery. You'll be responsible for architecting CI/CD pipelines, maintaining containerized applications using Docker and Kubernetes, implementing infrastructure as code with Terraform, and monitoring system performance. This role involves collaboration with development teams to streamline deployment processes, troubleshoot production issues, and implement security best practices. Experience with AWS, Azure, or GCP is essential, along with proficiency in scripting languages (Python, Bash), configuration management tools (Ansible, Chef), and monitoring solutions (Prometheus, Grafana, ELK stack). You'll play a crucial role in improving development velocity while maintaining high availability and security standards for our production systems.",
    aiSummary: "⚙️ Perfect for: Infrastructure specialists who enjoy optimizing systems and enabling developer productivity. This role offers exposure to cutting-edge cloud technologies, automation tools, and the satisfaction of building robust, scalable systems. Excellent opportunity for growth in cloud architecture and site reliability engineering.",
    category: "engineering",
    company: "CloudTech",
    location: "Seattle",
    salary: "$110K - $160K"
  },
  {
    title: "Content Marketing Specialist",
    description: "Develop and execute comprehensive content strategies that drive engagement, lead generation, and brand awareness across multiple digital channels. You'll create high-quality blog posts, whitepapers, case studies, email campaigns, and social media content while optimizing for SEO and conversion. This role involves content planning, editorial calendar management, performance analytics, and collaboration with design and marketing teams. The ideal candidate should have strong writing skills, SEO knowledge, experience with content management systems, and familiarity with marketing automation platforms. You'll conduct keyword research, analyze content performance metrics, and continuously optimize content based on data insights. Knowledge of HTML, basic design principles, and social media management tools will be valuable additions to your skillset.",
    aiSummary: "📝 Great for: Strategic writers who want to blend creativity with data-driven marketing. This position offers opportunity to build thought leadership content, work with diverse content formats, and see direct impact on business growth. Perfect for content creators looking to advance their marketing expertise.",
    category: "marketing",
    company: "ContentCorp",
    location: "Chicago",
    salary: "$50K - $75K"
  },
  {
    title: "Product Designer",
    description: "Lead end-to-end product design from initial concept through successful launch, working closely with cross-functional teams to solve complex user problems and create exceptional digital experiences. You'll conduct user research, create personas and user journeys, develop wireframes and high-fidelity prototypes, and establish design systems that scale across multiple products. This role requires expertise in design thinking methodologies, user-centered design principles, and proficiency in tools like Figma, Sketch, and prototyping platforms. You'll analyze user feedback, conduct usability testing, iterate on designs based on data insights, and collaborate with engineers to ensure proper implementation. The position offers opportunities to influence product strategy, mentor junior designers, and drive design excellence across the organization.",
    aiSummary: "🎯 Excellent for: Design leaders who want to drive product strategy and create meaningful user experiences. This remote role offers significant autonomy, exposure to complex design challenges, and opportunity to shape product direction. Ideal for designers seeking strategic impact and leadership development.",
    category: "design",
    company: "ProductLabs",
    location: "Remote",
    salary: "$95K - $135K"
  },
  {
    title: "Account Executive",
    description: "Manage strategic client relationships and drive new business development through consultative selling and account management expertise. You'll be responsible for understanding client needs, developing customized solutions, negotiating contracts, and ensuring long-term client satisfaction and retention. This role involves regular client meetings, proposal development, competitive analysis, and collaboration with internal teams to deliver exceptional service. The ideal candidate should have strong B2B sales experience, excellent communication skills, CRM proficiency, and the ability to manage complex sales cycles. You'll analyze market trends, identify expansion opportunities within existing accounts, and contribute to sales strategy development. Success in this role leads to significant earning potential and advancement opportunities into senior account management or sales leadership positions.",
    aiSummary: "🤝 Perfect for: Relationship-focused sales professionals who excel at consultative selling and long-term account growth. This role offers strong earning potential, professional development, and the satisfaction of building lasting business partnerships. Great opportunity for sales career advancement.",
    category: "sales",
    company: "SalesForce Pro",
    location: "Boston",
    salary: "$70K - $120K"
  },
  {
    title: "Backend Developer",
    description: "Build robust, scalable server-side applications and APIs that power our web and mobile platforms. You'll design and implement microservices architecture, optimize database performance, ensure data security, and integrate with third-party services. This role involves working with languages like Python, Java, or Go, along with frameworks such as Django, Spring Boot, or Gin. You'll be responsible for API design and documentation, implementing authentication and authorization systems, performance monitoring, and maintaining high availability systems. Experience with relational and NoSQL databases, message queues, caching systems, and cloud services is highly valued. You'll collaborate with frontend developers, DevOps engineers, and product teams to deliver reliable, efficient backend solutions that scale with our growing user base.",
    aiSummary: "⚡ Ideal for: Backend specialists who enjoy building the foundation that powers great applications. This role offers deep technical challenges, modern tech stack exposure, and opportunity to architect systems that serve millions of users. Perfect for developers who want to focus on performance, scalability, and robust system design.",
    category: "engineering",
    company: "ServerSoft",
    location: "Denver",
    salary: "$100K - $150K"
  },
  {
    title: "Social Media Manager",
    description: "Develop and execute comprehensive social media strategies across multiple platforms including Facebook, Instagram, Twitter, LinkedIn, and TikTok to build brand awareness, engage audiences, and drive business growth. You'll create content calendars, manage community interactions, analyze performance metrics, and stay current with social media trends and algorithm changes. This role involves collaborating with content creators, graphic designers, and marketing teams to produce engaging multimedia content. You'll monitor brand mentions, manage social media advertising campaigns, respond to customer inquiries, and develop influencer partnership strategies. The ideal candidate should have experience with social media management tools, analytics platforms, paid social advertising, and crisis management. Strong writing skills, creativity, and ability to adapt quickly to platform changes are essential.",
    aiSummary: "📱 Great for: Social media enthusiasts who want to build brand communities and drive engagement across digital platforms. This role offers creative freedom, exposure to emerging social trends, and direct impact on brand visibility. Perfect for marketers who enjoy real-time audience interaction and data-driven content optimization.",
    category: "marketing",
    company: "SocialBuzz",
    location: "Miami",
    salary: "$45K - $70K"
  },
  {
    title: "Mobile App Developer",
    description: "Develop high-performance native mobile applications for iOS and Android platforms, focusing on user experience, performance optimization, and platform-specific design guidelines. You'll work with Swift for iOS and Kotlin/Java for Android, implementing features like push notifications, offline functionality, location services, and third-party integrations. This role involves collaborating with UX/UI designers, backend developers, and product managers to deliver polished mobile experiences. You'll be responsible for app store submissions, version management, performance monitoring, and user feedback analysis. Experience with mobile development frameworks, testing methodologies, and app analytics tools is essential. Knowledge of cross-platform technologies like React Native or Flutter is a plus. You'll contribute to technical architecture decisions and mentor junior developers.",
    aiSummary: "📱 Perfect for: Mobile development specialists who want to create apps that millions of users interact with daily. This remote role offers flexibility, exposure to cutting-edge mobile technologies, and opportunity to influence mobile strategy. Excellent for developers passionate about mobile UX and performance optimization.",
    category: "engineering",
    company: "MobileFirst",
    location: "Remote",
    salary: "$105K - $155K"
  },
  {
    title: "Brand Designer",
    description: "Shape and evolve brand identity through compelling visual experiences that resonate with target audiences and differentiate our company in the marketplace. You'll develop brand guidelines, create visual identity systems, design packaging and promotional materials, and ensure consistent brand application across all touchpoints. This role involves conducting brand research, analyzing competitor landscapes, creating mood boards and style guides, and collaborating with marketing and product teams. You'll design logos, typography systems, color palettes, and iconography while maintaining brand coherence across digital and print media. The ideal candidate should have expertise in brand strategy, visual design principles, and proficiency in Adobe Creative Suite. A strong portfolio showcasing successful brand projects and understanding of market positioning is essential.",
    aiSummary: "🎨 Excellent for: Brand specialists who want to create lasting visual identities that drive business success. This role offers creative leadership opportunities, strategic brand thinking, and chance to see your designs impact company growth. Perfect for designers who enjoy combining artistic vision with business strategy.",
    category: "design",
    company: "BrandMakers",
    location: "Portland",
    salary: "$65K - $95K"
  },
  {
    title: "Sales Manager",
    description: "Lead and motivate a high-performing sales team to achieve revenue targets, develop new business opportunities, and maintain strong client relationships. You'll be responsible for sales strategy development, team coaching and training, performance management, and pipeline forecasting. This role involves recruiting and onboarding new sales representatives, implementing sales processes and tools, analyzing market trends, and collaborating with marketing and customer success teams. You'll conduct regular team meetings, individual coaching sessions, and client presentations while ensuring adherence to sales methodologies and CRM best practices. The ideal candidate should have proven sales leadership experience, strong analytical skills, and the ability to inspire and develop sales talent. Success in this role leads to significant career advancement opportunities in sales leadership.",
    aiSummary: "👥 Perfect for: Sales leaders who excel at building and motivating high-performing teams. This role offers significant leadership responsibility, direct impact on revenue growth, and excellent advancement opportunities. Ideal for experienced sales professionals ready to transition into management and team development.",
    category: "sales",
    company: "SalesLeaders",
    location: "Dallas",
    salary: "$85K - $130K"
  },
  {
    title: "Full Stack Developer",
    description: "Work across the entire technology stack, developing both client-side and server-side applications using modern frameworks and technologies. You'll build responsive frontend interfaces with React, Vue.js, or Angular while creating robust backend APIs with Node.js, Python, or Java. This role involves database design and optimization, third-party service integration, deployment and monitoring of applications, and collaboration with cross-functional teams. You'll participate in architecture decisions, code reviews, and technical planning while ensuring applications are scalable, secure, and performant. The ideal candidate should have experience with both frontend and backend technologies, RESTful API design, database management, and cloud deployment. Knowledge of DevOps practices, testing methodologies, and agile development processes is highly valued.",
    aiSummary: "🚀 Great for: Versatile developers who enjoy working across the full technology stack and building end-to-end solutions. This role offers broad technical exposure, diverse project types, and opportunity to influence entire application architecture. Perfect for developers who like variety and want to become technical generalists.",
    category: "engineering",
    company: "FullStackCorp",
    location: "Nashville",
    salary: "$95K - $145K"
  },
  {
    title: "Digital Marketing Analyst",
    description: "Analyze marketing performance data across multiple channels to provide actionable insights that drive campaign optimization, customer acquisition, and revenue growth. You'll work with web analytics tools, marketing automation platforms, and business intelligence software to track KPIs, identify trends, and recommend strategic improvements. This role involves creating comprehensive reports and dashboards, conducting A/B tests, analyzing customer journey data, and collaborating with marketing teams to implement data-driven strategies. The ideal candidate should have strong analytical skills, proficiency in Google Analytics, SQL knowledge, and experience with data visualization tools like Tableau or Power BI. You'll present findings to stakeholders and contribute to marketing strategy development based on data insights.",
    aiSummary: "📊 Ideal for: Data-driven marketers who love uncovering insights that drive business growth. This remote role offers flexibility, exposure to cutting-edge analytics tools, and direct impact on marketing strategy. Perfect for analytical minds who want to bridge the gap between data and marketing success.",
    category: "marketing",
    company: "DataMarketing",
    location: "Remote",
    salary: "$55K - $80K"
  },
  {
    title: "UX Researcher",
    description: "Conduct comprehensive user research and usability testing to inform product decisions, improve user experiences, and validate design hypotheses. You'll design and execute research studies including user interviews, surveys, card sorting, and moderated usability tests. This role involves analyzing behavioral data, creating user personas and journey maps, presenting research findings to cross-functional teams, and collaborating with designers and product managers to translate insights into actionable recommendations. The ideal candidate should have experience with research methodologies, statistical analysis, and user research tools. A background in psychology, human-computer interaction, or related field is preferred. You'll advocate for user needs throughout the product development process and help establish user-centered design practices.",
    aiSummary: "🔍 Perfect for: Research-minded professionals who want to be the voice of users in product development. This role offers opportunity to influence product strategy through user insights, work with diverse research methodologies, and collaborate with multidisciplinary teams. Great for those passionate about understanding human behavior and improving user experiences.",
    category: "design",
    company: "ResearchLab",
    location: "San Diego",
    salary: "$75K - $110K"
  },
  {
    title: "Business Development Representative",
    description: "Generate qualified leads and identify new business opportunities through prospecting, relationship building, and strategic outreach to potential clients. You'll research target markets, conduct cold calls and emails, qualify prospects, and schedule meetings for senior sales team members. This entry-level role provides comprehensive training in sales methodologies, CRM usage, and industry knowledge while offering clear advancement paths. You'll analyze lead data, track pipeline metrics, attend networking events, and collaborate with marketing teams to optimize lead generation strategies. The ideal candidate should have strong communication skills, resilience, goal-oriented mindset, and eagerness to learn. This position offers excellent foundation for building a successful sales career with opportunities for rapid advancement.",
    aiSummary: "🌟 Excellent for: Ambitious professionals starting their sales career who want comprehensive training and clear advancement opportunities. This role offers mentorship, skill development, and direct path to account executive positions. Perfect for driven individuals who enjoy relationship building and want to grow in sales.",
    category: "sales",
    company: "BizDev Inc",
    location: "Phoenix",
    salary: "$40K - $65K"
  },
  {
    title: "Data Engineer",
    description: "Design, build, and maintain large-scale data infrastructure and pipelines that enable data-driven decision making across the organization. You'll work with big data technologies including Apache Spark, Hadoop, Kafka, and cloud-based data services to process and transform massive datasets. This role involves optimizing data workflows, ensuring data quality and reliability, implementing data governance practices, and collaborating with data scientists and analysts to support their analytical needs. You'll design ETL/ELT processes, manage data warehouses and lakes, and monitor system performance. The ideal candidate should have experience with distributed computing, SQL optimization, cloud platforms (AWS, GCP, Azure), and programming languages like Python or Scala. Knowledge of machine learning pipelines and real-time data processing is highly valued.",
    aiSummary: "⚡ Perfect for: Data infrastructure specialists who enjoy building systems that power data science and analytics. This role offers exposure to cutting-edge big data technologies, significant technical challenges, and opportunity to enable data-driven insights across the organization. Ideal for engineers passionate about scalable data solutions.",
    category: "engineering",
    company: "DataFlow",
    location: "Atlanta",
    salary: "$115K - $165K"
  },
  {
    title: "Email Marketing Specialist",
    description: "Design, develop, and execute strategic email marketing campaigns that drive customer engagement, retention, and conversion across diverse audience segments. You'll create compelling email content, design responsive templates, implement automation workflows, and optimize campaigns based on performance analytics. This role involves A/B testing subject lines and content, managing subscriber lists and segmentation, ensuring deliverability and compliance with email regulations, and collaborating with design and content teams. The ideal candidate should have experience with email marketing platforms like Mailchimp, Klaviyo, or HubSpot, along with HTML/CSS knowledge for template customization. You'll analyze campaign metrics, develop lifecycle email series, and contribute to overall marketing strategy through email channel optimization.",
    aiSummary: "📧 Great for: Marketing specialists who want to master one of the highest ROI marketing channels. This role offers opportunity to develop technical email marketing skills, see direct impact on customer engagement, and work with sophisticated automation tools. Perfect for detail-oriented marketers who enjoy data-driven campaign optimization.",
    category: "marketing",
    company: "EmailPro",
    location: "Tampa",
    salary: "$48K - $72K"
  },
  {
    title: "Motion Graphics Designer",
    description: "Create dynamic animated content for video productions, digital advertising, social media campaigns, and interactive web experiences. You'll develop motion graphics, animated logos, explainer videos, and visual effects using industry-standard software including After Effects, Cinema 4D, and Premier Pro. This role involves collaborating with creative directors, video producers, and marketing teams to bring concepts to life through engaging visual storytelling. You'll manage projects from concept development through final delivery, ensuring animations align with brand guidelines and project objectives. The ideal candidate should have strong foundation in animation principles, typography in motion, color theory, and storytelling. Experience with 3D animation, compositing, and sound design is highly valued. You'll contribute to creative brainstorming sessions and stay current with motion design trends.",
    aiSummary: "🎬 Excellent for: Creative animators who want to bring ideas to life through motion and tell stories that captivate audiences. This role offers diverse project types, creative collaboration opportunities, and chance to work with cutting-edge animation tools. Perfect for artists passionate about combining technical skills with creative expression.",
    category: "design",
    company: "MotionStudios",
    location: "Las Vegas",
    salary: "$60K - $90K"
  },
  {
    title: "Inside Sales Representative",
    description: "Drive revenue growth through phone and email-based sales activities, focusing on lead qualification, product demonstrations, and closing deals with small to medium-sized business clients. You'll manage a sales pipeline, conduct virtual product presentations, negotiate pricing and contracts, and maintain ongoing relationships with existing customers for upselling opportunities. This role involves using CRM systems to track activities and performance, collaborating with marketing teams on lead quality, and providing customer feedback to product development teams. The ideal candidate should have excellent communication skills, persistence, goal-oriented mindset, and ability to build rapport quickly over phone and email. Experience with sales methodologies, objection handling, and consultative selling approaches is preferred. This position offers strong commission potential and advancement opportunities.",
    aiSummary: "📞 Ideal for: Sales professionals who excel at remote relationship building and enjoy the efficiency of inside sales. This role offers strong earning potential, skill development in virtual selling, and clear advancement paths. Great for driven individuals who want to master consultative sales techniques.",
    category: "sales",
    company: "InsideSales Co",
    location: "Salt Lake City",
    salary: "$45K - $75K"
  },
  {
    title: "Machine Learning Engineer",
    description: "Develop, deploy, and maintain machine learning models and algorithms that solve complex business problems and enhance product capabilities. You'll work on the entire ML lifecycle from data preprocessing and feature engineering to model training, evaluation, and production deployment. This role involves collaborating with data scientists, software engineers, and product teams to implement scalable ML solutions using frameworks like TensorFlow, PyTorch, and scikit-learn. You'll optimize model performance, implement MLOps practices, monitor model drift, and ensure reliable production systems. The ideal candidate should have strong programming skills in Python, experience with cloud ML platforms, and deep understanding of statistical methods and algorithm optimization. PhD in Machine Learning, Computer Science, or related field is preferred along with experience in deep learning, NLP, or computer vision.",
    aiSummary: "🤖 Perfect for: ML specialists who want to build intelligent systems that solve real-world problems at scale. This remote role offers cutting-edge technology exposure, research opportunities, and chance to work on groundbreaking AI applications. Ideal for those passionate about advancing the field of machine learning.",
    category: "engineering",
    company: "AI Solutions",
    location: "Remote",
    salary: "$130K - $200K"
  },
  {
    title: "Growth Marketing Manager",
    description: "Drive user acquisition, engagement, and retention through innovative, data-driven marketing strategies and growth hacking techniques. You'll design and execute experiments across multiple channels including paid advertising, social media, content marketing, and referral programs to optimize the entire customer funnel. This role involves analyzing user behavior data, identifying growth opportunities, implementing viral and retention strategies, and collaborating with product teams to improve user experience. The ideal candidate should have experience with growth analytics tools, A/B testing platforms, and performance marketing. You'll develop cohort analyses, track lifetime value metrics, optimize conversion funnels, and scale successful growth initiatives. Strong analytical skills, creativity, and understanding of user psychology are essential for success in this fast-paced, results-oriented role.",
    aiSummary: "📈 Excellent for: Innovative marketers who want to combine creativity with data science to drive explosive business growth. This role offers opportunity to experiment with cutting-edge growth techniques, work with cross-functional teams, and see direct impact on company success. Perfect for analytical marketers who thrive in fast-paced, experimental environments.",
    category: "marketing",
    company: "GrowthHackers",
    location: "San Francisco",
    salary: "$80K - $120K"
  }
]

// Generate dummy job data when no real data is available
const generateDummyJobs = (count: number = 25) => {
  return Array.from({ length: count }, (_, index) => {
    const job = sampleJobs[index % sampleJobs.length]
    // Use index to create consistent dates that won't change
    const daysAgo = (index % 30) + 1 // 1-30 days ago
    const postedDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000)
    
    return {
      id: `dummy-job-${index + 1}`,
      job_id: `dummy-job-${index + 1}`,
      ...job,
      postedDate: (postedDate.toISOString()),
    }
  })
}

const listingsSearchSchema = z.object({
  page: z.number().catch(1),
  search: z.string().optional(),
  category: z.string().optional(),
  view: z.enum(["all", "saved", "applied"]).catch("all"),
})

const PER_PAGE = 10

export const Route = createFileRoute("/_layout/listings")({
  component: ListingsPage,
  validateSearch: listingsSearchSchema,
})

function ListingsPage() {
  const navigate = useNavigate({ from: Route.fullPath })
  const { page, search, category, view } = Route.useSearch()
  const queryClient = useQueryClient()
  
  // Local state for search and filter inputs
  const [searchTerm, setSearchTerm] = useState(search || "")
  const [selectedCategory, setSelectedCategory] = useState(category || "all")
  
  // Modal state for job details
  const [selectedJob, setSelectedJob] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  
  // AI Summary state
  const [isGeneratingAISummary, setIsGeneratingAISummary] = useState(false)
  const [displayedAISummary, setDisplayedAISummary] = useState<string | null>(null)
  const [viewedAISummaries, setViewedAISummaries] = useState<Set<string>>(new Set())
  
  // Use the notifications hook
  const { 
    notifications,
    appliedJobsCount, 
    savedJobsCount, 
    applyToJob, 
    saveJob
  } = useNotifications()

  // AI Summary generation mutation
  const generateAISummaryMutation = useMutation({
    mutationFn: async (jobId: string) => {
      
      const result = await JobsService.generateAiSummary({ jobId });
      return result;
    },
    onSuccess: (data, jobId) => {
      // Cast the unknown response to the expected shape
      const result = data as { ai_summary: string };
      
      // Set the displayed AI summary
      setDisplayedAISummary(result.ai_summary);
      
      // Mark this job as having viewed AI summary in this session
      setViewedAISummaries(prev => new Set([...prev, jobId]));
      
      // Update the selected job with the new AI summary
      if (selectedJob && selectedJob.id === jobId) {
        setSelectedJob({
          ...selectedJob,
          aiSummary: result.ai_summary
        });
      }
      
      // Invalidate and refetch jobs to update the cache
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      
      setIsGeneratingAISummary(false);
    },
    onError: (error) => {
      console.error(' Mutation error:', error);
      setIsGeneratingAISummary(false);
    }
  });

  // Helper function to generate AI summary
  const handleGenerateAISummary = async () => {    
    if (!selectedJob || isGeneratingAISummary) {
      return;
    }
    setIsGeneratingAISummary(true);
    generateAISummaryMutation.mutate(selectedJob.id);
  };

  // Helper functions to check job status from notifications
  const isJobApplied = (jobId: string) => {
    return notifications.some(notification => 
      notification.job_id === jobId && notification.applied
    )
  }

  const isJobSaved = (jobId: string) => {
    return notifications.some(notification => 
      notification.job_id === jobId && notification.saved
    )
  }

  // Color mode values for dark/light theme
  const bgColor = { _light: "white", _dark: "gray.800" }
  const cardBgColor = { _light: "gray.50", _dark: "gray.700" }
  const borderColor = { _light: "gray.200", _dark: "gray.600" }
  const textColor = { _light: "gray.900", _dark: "white" }
  const mutedTextColor = { _light: "gray.600", _dark: "gray.400" }

  const {
    data: jobs,
    isPending,
    error,
  } = useQuery({
    queryKey: ["jobs", { page, search: searchTerm, category: selectedCategory, view }],
    queryFn: async () => {
      const result = await JobsService.getAllJobs({ search: searchTerm || undefined })
      return result
    },
    placeholderData: (prevData) => prevData,
  })

  // Get all dummy jobs for demonstration (simulate having more data than the API returns)
  const allDummyJobs = generateDummyJobs(30)
  
  // Use real jobs data if available, or use dummy data for demonstration
  let allJobListings: any[] = []
  
  if (jobs && Array.isArray(jobs) && jobs.length > 0) {
    allJobListings = jobs.map((job, index) => ({
      ...job,
      // Map actual API fields to expected component fields
      title: job.job_title || sampleJobs[index % sampleJobs.length].title,
      description: job.job_description || sampleJobs[index % sampleJobs.length].description,
      aiSummary: job.ai_summary || null,
      company: job.company_name || sampleJobs[index % sampleJobs.length].company,
      location: job.job_location || sampleJobs[index % sampleJobs.length].location,
      salary: job.job_salary || sampleJobs[index % sampleJobs.length].salary,
      category: mapJobCategory(job.job_category || job.job_type) || "others",
      postedDate: job.posted_at ? new Date(job.posted_at).toLocaleDateString() : new Date().toLocaleDateString(),
      id: job.job_id || `job-${index}`,
      platform: job.platform || "JobHub",
      url: job.job_link
    }))
  } else {
    // Use dummy data for demonstration
    allJobListings = allDummyJobs
  }
  
  // Apply filters to all jobs
  const filteredJobs = allJobListings.filter((job) => {
    // Apply search filter (reactive search using searchTerm instead of search)
    const matchesSearch = !searchTerm || 
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (job.description && job.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      job.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(searchTerm.toLowerCase())
    
    // Apply category filter
    const matchesCategory = selectedCategory === "all" || job.category === selectedCategory
    
    // Apply view filter (all jobs vs saved jobs vs applied jobs)
    const matchesView = view === "all" || 
                       (view === "saved" && isJobSaved(job.id)) ||
                       (view === "applied" && isJobApplied(job.id))
    
    return matchesSearch && matchesCategory && matchesView
  })

  // Implement client-side pagination for demo
  const totalJobs = filteredJobs.length
  const startIndex = (page - 1) * PER_PAGE
  const endIndex = startIndex + PER_PAGE
  const paginatedJobs = filteredJobs.slice(startIndex, endIndex)
  const totalPages = Math.ceil(totalJobs / PER_PAGE)

  // Reactive search with debouncing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      navigate({
        to: Route.fullPath,
        search: {
          page: 1,
          search: searchTerm || undefined,
          category: selectedCategory !== "all" ? selectedCategory : undefined,
          view: view !== "all" ? view : undefined,
        },
      })
    }, 300) // 300ms debounce

    return () => clearTimeout(timeoutId)
  }, [searchTerm, selectedCategory])

  const handleReset = () => {
    setSearchTerm("")
    setSelectedCategory("all")
    navigate({
      to: Route.fullPath,
      search: { page: 1, view: view !== "all" ? view : undefined },
    })
  }

  const handleViewChange = (newView: "all" | "saved" | "applied") => {
    navigate({
      to: Route.fullPath,
      search: {
        page: 1,
        search: searchTerm || undefined,
        category: selectedCategory !== "all" ? selectedCategory : undefined,
        view: newView !== "all" ? newView : undefined,
      },
    })
  }

  const handleViewDetails = (job: any) => {
    setSelectedJob(job)
    setIsModalOpen(true)
    
    // Check if this job's AI summary was previously viewed in this session
    if (viewedAISummaries.has(job.id) && job.aiSummary) {
      setDisplayedAISummary(job.aiSummary)
    } else {
      setDisplayedAISummary(null)
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedJob(null)
    setIsGeneratingAISummary(false)
    setDisplayedAISummary(null)
  }

  const handleSaveJob = async (jobId: string) => {
    try {
      // Check if job is currently saved and toggle
      const currentlySaved = isJobSaved(jobId)
      await saveJob(jobId, !currentlySaved)
    } catch (error) {
      console.error('Failed to save job:', error)
    }
  }

  const handleApplyJob = async (jobId: string) => {
    try {
      const applied = await applyToJob(jobId)
      if (applied) {
        // Close the modal after applying
        setIsModalOpen(false)
        setSelectedJob(null)
      }
    } catch (error) {
      console.error('Failed to apply to job:', error)
    }
  }

  if (isPending) {
    return (
      <Container maxW="full" overflowY="hidden" height="100vh">
        <Heading size="lg" pt={12}>
          Job Listings
        </Heading>
        <div>Loading job listings...</div>
      </Container>
    )
  }

  if (error) {
    console.error("Error loading jobs:", error)
  }

  return (
    <Container maxW="full" height="100vh" display="flex" flexDirection="column" overflowY="hidden">
      <Heading size="lg" pt={6} pb={4}>
        Job Listings
      </Heading>

      {/* View Toggle */}
      <Flex gap={2} mb={4}>
        <Button
          size="sm"
          variant={view === "all" ? "solid" : "outline"}
          colorScheme="blue"
          onClick={() => handleViewChange("all")}
        >
          <FiEye style={{ marginRight: "8px" }} />
          All Jobs ({view === "all" ? filteredJobs.length : allJobListings.length})
        </Button>
        <Button
          size="sm"
          variant={view === "saved" ? "solid" : "outline"}
          colorScheme="green"
          onClick={() => handleViewChange("saved")}
        >
          <FiBookmark style={{ marginRight: "8px" }} />
          Saved Jobs ({savedJobsCount})
        </Button>
        <Button
          size="sm"
          variant={view === "applied" ? "solid" : "outline"}
          colorScheme="purple"
          onClick={() => handleViewChange("applied")}
        >
          <FiBriefcase style={{ marginRight: "8px" }} />
          Applied Jobs ({appliedJobsCount})
        </Button>
      </Flex>

      {/* Quick Stats */}
      <Flex gap={4} mb={4} wrap="wrap">
        <Box bg={{ _light: "blue.50", _dark: "blue.900" }} p={3} borderRadius="md" borderLeft="3px" borderLeftColor="blue.400" minW="100px">
          <Text fontSize="xl" fontWeight="bold" color="blue.600">
            {allJobListings.filter((job: any) => job.category === "technology").length}
          </Text>
          <Text fontSize="xs" color={mutedTextColor}>Technology</Text>
        </Box>
        <Box bg={{ _light: "green.50", _dark: "green.900" }} p={3} borderRadius="md" borderLeft="3px" borderLeftColor="green.400" minW="100px">
          <Text fontSize="xl" fontWeight="bold" color="green.600">
            {allJobListings.filter((job: any) => job.category === "accounting").length}
          </Text>
          <Text fontSize="xs" color={mutedTextColor}>Accounting</Text>
        </Box>
        <Box bg={{ _light: "purple.50", _dark: "purple.900" }} p={3} borderRadius="md" borderLeft="3px" borderLeftColor="purple.400" minW="100px">
          <Text fontSize="xl" fontWeight="bold" color="purple.600">
            {allJobListings.filter((job: any) => job.category === "banking").length}
          </Text>
          <Text fontSize="xs" color={mutedTextColor}>Banking</Text>
        </Box>
        <Box bg={{ _light: "orange.50", _dark: "orange.900" }} p={3} borderRadius="md" borderLeft="3px" borderLeftColor="orange.400" minW="100px">
          <Text fontSize="xl" fontWeight="bold" color="orange.600">
            {allJobListings.filter((job: any) => job.category === "hr").length}
          </Text>
          <Text fontSize="xs" color={mutedTextColor}>HR</Text>
        </Box>
        <Box bg={{ _light: "gray.50", _dark: "gray.900" }} p={3} borderRadius="md" borderLeft="3px" borderLeftColor="gray.400" minW="100px">
          <Text fontSize="xl" fontWeight="bold" color="gray.600">
            {allJobListings.filter((job: any) => job.category === "others" || job.category === "NA" || !job.category).length}
          </Text>
          <Text fontSize="xs" color={mutedTextColor}>Others</Text>
        </Box>
      </Flex>
      
      {/* Search and Filter Section */}
      <Box mb={4} p={3} bg={cardBgColor} borderRadius="md" border="1px solid" borderColor={borderColor}>
        <Flex gap={4} wrap="wrap" align="end">
          <Box flex="1" minW="250px">
            <Text fontSize="xs" fontWeight="medium" mb={1} color={textColor}>Search Jobs</Text>
            <Input
              size="sm"
              placeholder="Search by title, description, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              bg={bgColor}
              borderColor={borderColor}
            />
          </Box>
          
          <Box minW="150px">
            <Text fontSize="xs" fontWeight="medium" mb={1} color={textColor}>Category</Text>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{ 
                padding: "6px 10px", 
                borderRadius: "6px", 
                border: "1px solid var(--chakra-colors-border)",
                backgroundColor: "var(--chakra-colors-bg)",
                color: "var(--chakra-colors-text)",
                width: "100%",
                fontSize: "14px"
              }}
            >
              <option value="all">All Categories</option>
              <option value="technology">Technology</option>
              <option value="accounting">Accounting</option>
              <option value="banking">Banking</option>
              <option value="hr">HR</option>
              <option value="others">Others</option>
            </select>
          </Box>
          
          <Button size="sm" variant="outline" onClick={handleReset}>
            Reset
          </Button>
        </Flex>
      </Box>

      {/* Results Summary */}
      <Flex justify="space-between" align="center" mb={3}>
        <Text fontSize="sm" color={mutedTextColor}>
          {view === "saved" ? "Saved jobs: " : view === "applied" ? "Applied jobs: " : ""}
          {paginatedJobs.length} of {totalJobs} job{totalJobs !== 1 ? 's' : ''} 
          {searchTerm && ` matching "${searchTerm}"`}
        </Text>
        
        {/* Compact Pagination Controls */}
        {totalPages > 1 && (
          <Flex align="center" gap={2}>
            <Button 
              variant="ghost" 
              size="xs"
              disabled={page === 1}
              onClick={() => navigate({ 
                to: Route.fullPath,
                search: { 
                  page: page - 1,
                  search: searchTerm || undefined,
                  category: selectedCategory !== "all" ? selectedCategory : undefined,
                  view: view !== "all" ? view : undefined
                } 
              })}
            >
              <FiChevronLeft />
            </Button>
            
            <Text fontSize="xs" color={textColor} px={2}>
              {page}/{totalPages}
            </Text>
            
            <Button 
              variant="ghost" 
              size="xs"
              disabled={page === totalPages}
              onClick={() => navigate({ 
                to: Route.fullPath,
                search: { 
                  page: page + 1,
                  search: searchTerm || undefined,
                  category: selectedCategory !== "all" ? selectedCategory : undefined,
                  view: view !== "all" ? view : undefined
                } 
              })}
            >
              <FiChevronRight />
            </Button>
          </Flex>
        )}
      </Flex>
      
      {/* Job Listings Table - Now takes remaining space */}
      <Box flex="1" overflowY="auto" border="1px solid" borderColor={borderColor} borderRadius="md">
        <Table.Root size="sm" bg={bgColor}>
          <Table.Header position="sticky" top="0" bg={cardBgColor} zIndex="1">
            <Table.Row>
              <Table.ColumnHeader color={textColor}>Job Title</Table.ColumnHeader>
              <Table.ColumnHeader color={textColor}>Company</Table.ColumnHeader>
              <Table.ColumnHeader color={textColor}>Location</Table.ColumnHeader>
              <Table.ColumnHeader color={textColor}>Salary</Table.ColumnHeader>
              <Table.ColumnHeader color={textColor}>Category</Table.ColumnHeader>
              <Table.ColumnHeader color={textColor}>Posted</Table.ColumnHeader>
              <Table.ColumnHeader color={textColor}>Actions</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {paginatedJobs.length === 0 ? (
              <Table.Row>
                <Table.Cell colSpan={7} textAlign="center" py={8}>
                  <Text color={mutedTextColor}>
                    {view === "saved" 
                      ? "No saved jobs found. Start bookmarking jobs you're interested in!"
                      : view === "applied"
                        ? "No applied jobs found. Start applying to jobs to track your applications!"
                        : searchTerm || selectedCategory !== "all" 
                          ? "No jobs found matching your criteria. Try adjusting your search or filters."
                          : "No job listings available at the moment."
                    }
                  </Text>
                </Table.Cell>
              </Table.Row>
            ) : (
              paginatedJobs.map((job) => (
                <Table.Row key={job.id} _hover={{ bg: cardBgColor }}>
                  <Table.Cell>
                    <Box>
                      <Flex align="center" gap={2} mb={1}>
                        <Text fontWeight="semibold" color="blue.500" fontSize="sm" _hover={{ textDecoration: "underline" }} onClick={() => handleViewDetails(job)} cursor="pointer">
                          {job.title}
                        </Text>
                        {isJobApplied(job.id) && (
                          <Box
                            px={2}
                            py={0.5}
                            borderRadius="full"
                            bg="green.100"
                            color="green.800"
                            fontSize="xs"
                            fontWeight="medium"
                          >
                            Applied ✓
                          </Box>
                        )}
                      </Flex>
                      {job.description && (
                        <Text fontSize="xs" color={mutedTextColor}
                          style={{
                            display: "-webkit-box",
                            WebkitLineClamp: 1,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden"
                          }}
                        >
                          {job.description}
                        </Text>
                      )}
                    </Box>
                  </Table.Cell>
                  <Table.Cell>
                    <Box>
                      <Text fontSize="sm" fontWeight="medium" color={textColor}>
                        {job.company}
                      </Text>
                      <Text fontSize="xs" color={mutedTextColor}>
                        {job.platform || 'JobHub'}
                      </Text>
                    </Box>
                  </Table.Cell>
                  <Table.Cell>
                    <Text fontSize="sm" color={textColor}>
                      {job.location}
                    </Text>
                  </Table.Cell>
                  <Table.Cell>
                    <Text fontSize="sm" fontWeight="medium" color={textColor}>
                      {job.salary === "NA" || !job.salary ? "Not specified" : job.salary}
                    </Text>
                  </Table.Cell>
                  <Table.Cell>
                    {jobCategories[job.category as keyof typeof jobCategories] ? (
                      <Box
                        px={2}
                        py={1}
                        borderRadius="md"
                        bg={`${jobCategories[job.category as keyof typeof jobCategories].color}.100`}
                        color={`${jobCategories[job.category as keyof typeof jobCategories].color}.800`}
                        fontSize="xs"
                        fontWeight="medium"
                        display="inline-block"
                      >
                        {jobCategories[job.category as keyof typeof jobCategories].label}
                      </Box>
                    ) : (
                      <Box
                        px={2}
                        py={1}
                        borderRadius="md"
                        bg="gray.100"
                        color="gray.800"
                        fontSize="xs"
                        fontWeight="medium"
                        display="inline-block"
                      >
                        Others
                      </Box>
                    )}
                  </Table.Cell>
                  <Table.Cell>
                    <Text fontSize="xs" color={mutedTextColor}>
                      {job.postedDate}
                    </Text>
                  </Table.Cell>
                  <Table.Cell>
                    <Flex gap={1}>
                      <Button 
                        size="xs" 
                        colorScheme="blue"
                        variant="outline"
                        onClick={() => handleViewDetails(job)}
                      >
                        View
                      </Button>
                      <Button
                        size="xs"
                        variant={isJobSaved(job.id) ? "solid" : "outline"}
                        colorScheme={isJobSaved(job.id) ? "red" : "gray"}
                        onClick={() => handleSaveJob(job.id)}
                      >
                        {isJobSaved(job.id) ? <FiHeart /> : <FiBookmark />}
                      </Button>
                    </Flex>
                  </Table.Cell>
                </Table.Row>
              ))
            )}
          </Table.Body>
        </Table.Root>
      </Box>

      {/* Job Details Modal */}
      {isModalOpen && selectedJob && (
        <Box
          position="fixed"
          top="0"
          left="0"
          width="100vw"
          height="100vh"
          bg="blackAlpha.600"
          display="flex"
          alignItems="center"
          justifyContent="center"
          zIndex="1000"
          onClick={handleCloseModal}
        >
          <Box
            bg={bgColor}
            borderRadius="lg"
            boxShadow="xl"
            maxWidth="900px"
            width="95%"
            maxHeight="90vh"
            overflow="hidden"
            display="flex"
            flexDirection="column"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <Flex justify="space-between" align="center" p={6} borderBottom="1px solid" borderColor={borderColor} flexShrink={0}>

              {/* to make the header and save button stick closer together*/}
              <Flex align="center">
                <Heading size="lg" color={textColor}>{selectedJob.title}</Heading>

                <Button
                  ml={2}
                  size="xs"
                  variant={isJobSaved(selectedJob.id) ? "solid" : "outline"}
                  colorScheme={isJobSaved(selectedJob.id) ? "red" : "gray"}
                  onClick={() => handleSaveJob(selectedJob.id)}
                >
                  {isJobSaved(selectedJob.id) ? <FiHeart /> : <FiBookmark />}
                </Button>
              </Flex>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleCloseModal}
                color={mutedTextColor}
              >
                <FiX size={20} />
              </Button>
            </Flex>

            {/* Modal Body */}
            <Box p={6} overflow="auto" flex="1">
              {/* Company and Basic Info */}
              <Flex gap={6} mb={6} wrap="wrap">
                <Box flex="1" minW="200px">
                  <Text fontSize="sm" color={mutedTextColor} mb={1}>Company</Text>
                  <Flex align="center" gap={2}>
                    <FiHome color="gray" />
                    <Text fontWeight="semibold" color={textColor}>{selectedJob.company}</Text>
                  </Flex>
                </Box>
                <Box flex="1" minW="200px">
                  <Text fontSize="sm" color={mutedTextColor} mb={1}>Location</Text>
                  <Flex align="center" gap={2}>
                    <FiMapPin color="gray" />
                    <Text color={textColor}>{selectedJob.location}</Text>
                  </Flex>
                </Box>
              </Flex>

              <Flex gap={6} mb={6} wrap="wrap">
                <Box flex="1" minW="200px">
                  <Text fontSize="sm" color={mutedTextColor} mb={1}>Salary Range</Text>
                  <Flex align="center" gap={2}>
                    <FiDollarSign color="gray" />
                    <Text fontWeight="semibold" color={textColor}>
                      {selectedJob.salary === "NA" || !selectedJob.salary ? "Not specified" : selectedJob.salary}
                    </Text>
                  </Flex>
                </Box>
                <Box flex="1" minW="200px">
                  <Text fontSize="sm" color={mutedTextColor} mb={1}>Posted Date</Text>
                  <Flex align="center" gap={2}>
                    <FiCalendar color="gray" />
                    <Text color={textColor}>{selectedJob.postedDate}</Text>
                  </Flex>
                </Box>
              </Flex>

              {/* Category Badge */}
              <Box mb={6}>
                <Text fontSize="sm" color={mutedTextColor} mb={2}>Category</Text>
                {jobCategories[selectedJob.category as keyof typeof jobCategories] ? (
                  <Box
                    px={3}
                    py={2}
                    borderRadius="md"
                    bg={`${jobCategories[selectedJob.category as keyof typeof jobCategories].color}.100`}
                    color={`${jobCategories[selectedJob.category as keyof typeof jobCategories].color}.800`}
                    fontSize="sm"
                    fontWeight="medium"
                    display="inline-block"
                  >
                    {jobCategories[selectedJob.category as keyof typeof jobCategories].label}
                  </Box>
                ) : (
                  <Box
                    px={3}
                    py={2}
                    borderRadius="md"
                    bg="gray.100"
                    color="gray.800"
                    fontSize="sm"
                    fontWeight="medium"
                    display="inline-block"
                  >
                    Others
                  </Box>
                )}
              </Box>

              {/* Job Description */}
              <Box mb={6}>
                <JobDescriptionSection
                  title="Job Description"
                  content={selectedJob.description}
                  bgColor={cardBgColor}
                  borderColor={borderColor}
                  textColor={textColor}
                  mutedTextColor={mutedTextColor}
                />
              </Box>

              {/* AI Summary */}
              <Box mb={6}>
                {displayedAISummary && displayedAISummary.trim() ? (
                  <JobDescriptionSection
                    title="AI Summary"
                    content={displayedAISummary}
                    bgColor={{ _light: "purple.50", _dark: "purple.900" }}
                    borderColor={{ _light: "purple.200", _dark: "purple.700" }}
                    textColor={textColor}
                    mutedTextColor={mutedTextColor}
                    isAiSummary={true}
                  />
                ) : (
                  <>
                    <Flex justify="space-between" align="center" mb={2}>
                      <Text fontSize="sm" color={mutedTextColor} fontWeight="medium">
                        AI Summary
                      </Text>
                      {(selectedJob.description || selectedJob.job_description) && 
                       (selectedJob.description?.trim() || selectedJob.job_description?.trim()) &&
                       selectedJob.description !== "Not stated" && 
                       selectedJob.job_description !== "Not stated" && (
                        <Button
                          size="xs"
                          colorScheme="purple"
                          variant="outline"
                          onClick={handleGenerateAISummary}
                          loading={isGeneratingAISummary}
                          loadingText="Generating..."
                          fontSize="xs"
                        >
                          {isGeneratingAISummary ? "Generating..." : "Generate AI Summary"}
                        </Button>
                      )}
                    </Flex>
                    
                    <Box 
                      p={5} 
                      bg={{ _light: "gray.50", _dark: "gray.700" }} 
                      borderRadius="lg" 
                      border="1px solid" 
                      borderColor={{ _light: "gray.200", _dark: "gray.600" }}
                      textAlign="center"
                    >
                      <Text color={mutedTextColor} fontSize="sm">
                        {isGeneratingAISummary 
                          ? "Generating AI summary..." 
                          : ((!selectedJob.description || !selectedJob.description.trim()) && 
                             (!selectedJob.job_description || !selectedJob.job_description.trim())) ||
                            selectedJob.description === "Not stated" ||
                            selectedJob.job_description === "Not stated"
                            ? "No job description available to generate AI summary."
                            : "No AI summary available. Click 'Generate AI Summary' to create one."
                        }
                      </Text>
                    </Box>
                  </>
                )}
              </Box>

              {/* Job Source */}
              <Box mb={6} p={4} bg={cardBgColor} borderRadius="md">
                <Text fontSize="sm" color={mutedTextColor} mb={1}>Job Source</Text>
                <Text color={textColor} fontWeight="medium">{selectedJob.platform || 'JobHub'}</Text>
                {selectedJob.url && (
                  <Text fontSize="xs" color="blue.500" mt={1}>
                    <a href={selectedJob.url} target="_blank" rel="noopener noreferrer">
                      View Original Posting →
                    </a>
                  </Text>
                )}
              </Box>
            </Box>

            {/* Action Buttons */}
            <Box p={6} borderTop="1px solid" borderColor={borderColor} flexShrink={0}>
              <Flex gap={4} justify="flex-end">
                <Button variant="outline" onClick={handleCloseModal}>
                  Close
                </Button>
                <Button 
                  colorScheme={isJobApplied(selectedJob.id) ? "green" : "blue"}
                  onClick={() => {
                    if (!isJobApplied(selectedJob.id)) {
                      // Open external URL first (use job URL if available, otherwise fallback)
                      const applicationUrl = selectedJob.url || "https://www.google.com"
                      window.open(applicationUrl, "_blank")
                      // Then mark as applied
                      handleApplyJob(selectedJob.id)
                    } else {
                      // If already applied, just open the external link
                      const applicationUrl = selectedJob.url || "https://www.google.com"
                      window.open(applicationUrl, "_blank")
                    }
                  }}
                >
                  {isJobApplied(selectedJob.id) ? "Applied ✓" : "Apply Now"}
                </Button>
              </Flex>
            </Box>
          </Box>
        </Box>
      )}
    </Container>
  )
}

export default ListingsPage
