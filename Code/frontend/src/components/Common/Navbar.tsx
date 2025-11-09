import { Flex, useBreakpointValue } from "@chakra-ui/react"
import { Link } from "@tanstack/react-router"

import { JobHubLogo } from "@/components/JobHubLogo"

function Navbar() {
  const display = useBreakpointValue({ base: "none", md: "flex" })

  return (
    <Flex
      display={display}
      justify="space-between"
      position="sticky"
      color="white"
      align="center"
      bg="bg.muted"
      w="100%"
      top={0}
      p={4}
      minH="60px"
    >
      <Link to="/" style={{ display: 'flex', alignItems: 'center' }}>
        <JobHubLogo width={60} height={40} />
      </Link>
    </Flex>
  )
}

export default Navbar
