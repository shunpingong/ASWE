import { Box } from "@chakra-ui/react"

interface JobHubLogoProps {
  width?: number
  height?: number
  className?: string
}

export const JobHubLogo = ({ width = 40, height = 40, className = "" }: JobHubLogoProps) => {
  // Calculate dimensions - always use icon-only sizing
  const logoWidth = width
  const logoHeight = height
  const viewBoxWidth = 40 // Fixed viewBox for icon

  // Centered coordinates for the icon
  const iconCenterX = 20
  const briefcaseLeft = 12
  const briefcaseRight = 28
  const handleLeft = 16
  const handleRight = 24
  const lineLeft = 10
  const lineRight = 30

  return (
    <Box className={className} display="flex" justifyContent="center" alignItems="center">
      <svg
        width={logoWidth}
        height={logoHeight}
        viewBox={`0 0 ${viewBoxWidth} 40`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="brandGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: "#3182ce", stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: "#2c5aa0", stopOpacity: 1 }} />
          </linearGradient>
        </defs>

        {/* Background circle with gradient */}
        <circle cx={iconCenterX} cy="20" r="18" fill="url(#brandGradient)" opacity="0.1" />

        {/* Briefcase icon */}
        <path
          d={`M${briefcaseLeft} 14H${briefcaseRight}C${briefcaseRight + 1.1} 14 ${briefcaseRight + 2} 14.9 ${briefcaseRight + 2} 16V28C${briefcaseRight + 2} 29.1 ${briefcaseRight + 1.1} 30 ${briefcaseRight} 30H${briefcaseLeft}C${briefcaseLeft - 1.1} 30 ${briefcaseLeft - 2} 29.1 ${briefcaseLeft - 2} 28V16C${briefcaseLeft - 2} 14.9 ${briefcaseLeft - 1.1} 14 ${briefcaseLeft} 14Z`}
          stroke="#3182ce"
          strokeWidth="2"
          fill="none"
        />
        <path
          d={`M${handleLeft} 14V12C${handleLeft} 10.9 ${handleLeft + 0.9} 10 ${handleLeft + 2} 10H${handleRight}C${handleRight + 1.1} 10 ${handleRight + 2} 10.9 ${handleRight + 2} 12V14`}
          stroke="#3182ce"
          strokeWidth="2"
          fill="none"
        />
        <path d={`M${lineLeft} 20H${lineRight}`} stroke="#3182ce" strokeWidth="2" />
      </svg>
    </Box>
  )
}
