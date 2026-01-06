
'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import React, { useState, FormEvent } from 'react';
import { Loader2, UserPlus, Eye, EyeOff, Check, ChevronsUpDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import Image from "next/image";
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';


const institutions = [
  "Dept. of Architecture, Andhra University",
  "ANU College of Architecture & Planning, Acharya Nagarjuna University",
  "School of Architecture, GITAM",
  "School of Planning and Architecture, Vijayawada",
  "M.R.K. College of Architecture",
  "Dept. of Architecture, K.L.E.F. University",
  "Chadalawada Aruna School of Architecture",
  "School of Architecture, Dr. YSR Architecture and Fine Arts University",
  "Guwahati College of Architecture",
  "Royal School of Architecture",
  "HAM-AK College of Architecture, Planning and Design",
  "Dept. of Architecture, National Institute of Technology, Patna",
  "School of Architecture, Gaya College of Engineering",
  "Dept. of Architecture, National Institute of Technology, Raipur",
  "Amity School of Architecture and Planning",
  "Chandigarh College of Architecture",
  "School of Planning and Architecture, Delhi",
  "College of Architecture Vastu Kala Academy",
  "Faculty of Architecture and Ekistics, Jamia Millia Islamia",
  "University School of Architecture & Planning, GGSIPU",
  "MBS School of Planning and Architecture",
  "Dept. of Architecture, Indira Gandhi Delhi Technical University for Women",
  "Dept. of Architecture and Planning, Netaji Subhas University of Tech.",
  "Goa College of Architecture, Panaji",
  "Faculty of Architecture, M.S. University of Baroda",
  "Faculty of Architecture, CEPT University",
  "D.C. Patel School of Architecture, APIED",
  "Faculty of Architecture, Sarvajanik College of Engineering & Tech.",
  "College of Architecture, SVIT Vasad",
  "Indubhai Parekh School of Architecture",
  "Institute of Architecture, HNGU",
  "G.C. Patel Institute of Architecture (VNSGU)",
  "School of Architecture, Anant National University",
  "School of Design and Architecture, Navrachana University",
  "Faculty of Architecture, Parul University",
  "Institute of Design, Environment and Architecture, Indus University",
  "Bhagwan Mahavir College of Architecture",
  "L.J. School of Architecture",
  "Raman Bhakta School of Architecture",
  "Institute of Architecture & Planning, Nirma University",
  "Swarrnim Institute of Design",
  "Sal School of Architecture",
  "Institute of Architecture, Ganpat University",
  "P.P. Savani School of Architecture",
  "Manjushree Institute of Design",
  "Dept. of Architecture, National Institute of Technology, Hamirpur",
  "Rajiv Gandhi Govt. Engineering College Kangra",
  "Sushant School of Art and Architecture",
  "Deen Bandhu Chhotu Ram University of Science & Tech.",
  "Gateway College of Architecture & Design",
  "Lingayas University School of Architecture",
  "Ganga Institute of Architecture & Town Planning",
  "Amity School of Architecture & Planning, Gurgaon",
  "Hindu College of Design, Architecture & Planning",
  "Dept. of Planning and Architecture, DLC SUPVA",
  "School of Architecture & Planning, K.R. Mangalam University",
  "Delhi Institute of Architecture & Planning",
  "World School of Planning and Architecture",
  "Jindal School of Design and Architecture",
  "St. Andrews College of Architecture & Planning",
  "CCLS College of Architecture & Design",
  "Dept. of Architecture, National Institute of Technology, Kurukshetra",
  "Dept. of Architecture & Planning, BIT Mesra",
  "School of Architecture and Landscaping, SMVD University",
  "School of Architecture, GCET Jammu",
  "School of Architecture-Kashmir",
  "Dept. of Architecture, Islamic University of Science & Tech.",
  "School of Architecture, UVCE",
  "Manipal School of Architecture and Planning",
  "School of Design and Architecture, Manipal University (Dubai)",
  "BMS College of Architecture",
  "School of Architecture, KLE Technological University",
  "Poojya Dr. Shivakumar Swamiji School of Architecture",
  "Dayananda Sagar College of Architecture",
  "School of Architecture, BLDEA’s College of Eng. & Tech.",
  "Malik Sandal Institute of Art & Architecture",
  "School of Architecture, M.S. Ramaiah Institute of Tech.",
  "R.V. College of Architecture",
  "School of Architecture, Siddaganga Institute of Tech.",
  "School of Architecture, Gogte Institute of Tech.",
  "School of Planning and Architecture, University of Mysore",
  "Acharya's NRV School of Architecture",
  "BMS School of Architecture",
  "The Oxford School of Architecture",
  "School of Architecture, Srinivas Institute of Tech.",
  "School of Architecture, DSATM",
  "SJB School of Architecture and Planning",
  "IMPACT School of Architecture",
  "Gopalan School of Architecture and Planning",
  "Mysore School of Architecture",
  "Bearys Enviro-Architecture Design School",
  "Nitte Institute of Architecture",
  "K.S. School of Architecture",
  "Wadiyar Centre For Architecture",
  "Aditya Academy of Architecture and Design",
  "School of Architecture, Reva University",
  "School of Architecture, CMR University",
  "Sri Siddhartha School of Architecture",
  "Faculty of Architecture, PES University",
  "Nitte School of Architecture Planning and Design",
  "Angadi School of Architecture",
  "RNS School of Architecture",
  "Sir MV School of Architecture",
  "School of Architecture, Christ University",
  "East West School of Architecture",
  "Dept. of Architecture, Sharnbasva University",
  "GSSS School of Architecture for Women",
  "Dept. of Architecture, College of Eng. Thiruvananthapuram",
  "School of Architecture, TKM College of Eng.",
  "School of Architecture, MES College of Eng.",
  "Dept. of Architecture, NIT Kozhikode",
  "School of Architecture, Govt. Eng. College Thrissur",
  "Devaki Ammas Guruvayurappan College of Architecture",
  "Bishop Jerome School of Architecture & Design",
  "School of Architecture, Rajiv-Gandhi Institute of Tech.",
  "Holy Crescent College of Architecture",
  "TKM School of Architecture, Kollam",
  "College of Architecture, Thiruvananthapuram",
  "IES-College-of Architecture",
  "ABATE Institute of Architecture",
  "School of Architecture, College of Eng. and Tech. Payyanur",
  "Asian School of Architecture and Design Innovations",
  "Global Institute of Architecture",
  "KMCT College of Architecture, Kozhikode",
  "KMCT College of Architecture, Kallanthode",
  "KMEA College of Architecture",
  "School of Architecture, Mookambika Technical Campus",
  "MES College of Architecture",
  "Marian College of Architecture & Planning",
  "Mangalam School of Architecture and Planning",
  "Eranad Knowledge City College of Architecture",
  "SCMS School of Architecture",
  "Vedavyasa College of Architecture",
  "Thejus College of Architecture",
  "DC School of Architecture and Design, Vagamon",
  "Avani Institute of Design",
  "Nehru College of Architecture",
  "SEED-A.P.J. Abdul Kalam School of Environmental Design",
  "DC School of Architecture and Design, Trivandrum",
  "Sir J.J. College of Architecture",
  "L.S. Raheja School of Architecture",
  "Academy of Architecture",
  "Dept. of Architecture, VNIT Nagpur",
  "BKPS College of Architecture",
  "School of Architecture, College of Eng. & Tech., Akola",
  "School of Architecture, D.Y. Patil College of Eng. & Tech.",
  "Dept. of Architecture, Maharashtra Institute of Tech.",
  "Prince Shivaji Maratha Boarding House's College of Arch.",
  "Marathwada Mitra Mandal's College of Architecture",
  "Dept. of Architecture, Jawahar Lal Nehru Eng. College",
  "MVP Samaj's College of Architecture",
  "Bharati Vidyapeeth's College of Architecture, Navi Mumbai",
  "Kamala Raheja Vidyanidhi Institute",
  "D.Y. Patil School of Architecture",
  "MES Pillai College of Architecture",
  "Rizvi College of Architecture",
  "Bharati Vidyapeeth University College of Architecture",
  "Smt. Manoramabai Mundle College of Architecture",
  "BNCA for Women, Pune",
  "Shri Siddeshwar Shikshan Mandal’s College of Architecture",
  "Appasaheb Birnale College of Architecture",
  "School of Architecture, KITS Ramtek",
  "Priyadarshini Institute of Architecture and Design Studies",
  "IES College of Architecture",
  "Dr. Baliram Hiray College of Architecture",
  "Pravara Rural College of Architecture",
  "Padmabhushan Dr. Vasantdada Patil College of Arch.",
  "M.C.E. Society's Allana College of Architecture",
  "Padmashree Dr. D.Y. Patil College of Architecture",
  "Sinhgad College of Architecture",
  "Balwant Sheth School of Architecture",
  "IDEAS-Institute of Design Education & Arch. Studies",
  "Vidya Pratishthan's School of Architecture",
  "ADA's Minerva College of Architecture",
  "P.R. Patil College of Architecture",
  "VIVA School of Architecture",
  "Pillai’s HOC College of Architecture",
  "School of Arch., AIKTC New Panvel",
  "Dr. D.Y. Patil School of Architecture, Pune",
  "Lokmanya Tilak Institute of Architecture & Design",
  "Tulsiramji Gaikwad-Patil College of Architecture",
  "St. Wilfred's Institute of Architecture",
  "Aayojan School of Architecture and Design, Pune",
  "SMEF’s BRICK School of Architecture",
  "Aditya College of Art, Architecture & Design",
  "Smt. Premalati Chavan College of Architecture",
  "Anantrao Pawar College of Architecture",
  "Thakur School of Architecture & Planning",
  "S.B. Patil College of Architecture and Design",
  "D.Y. Patil School of Architecture, Ambi",
  "School of Environment and Architecture",
  "C.T.E.S. College of Architecture",
  "KJ's Trinity College of Architecture",
  "Yashoda College of Architecture, Satara",
  "Amity School of Architecture and Planning, Panvel",
  "Smt. Kashibai Navale College of Architecture",
  "MET’s School of Architecture and Interior Design",
  "Vishwaniketan College of Architecture",
  "Shri Shivaji Maratha Society's College of Architecture",
  "Shri S.D. Patil College of Architecture",
  "Smt. K.L. Tiwari College of Architecture",
  "MIT ADT University’s School of Architecture",
  "Pune District Education Association’s College of Arch.",
  "Ramesh Phirodia College of Architecture",
  "School of Architecture, SSPU Pune",
  "Vivekanand Education Society College of Architecture",
  "D.Y. Patil College of Architecture, Talsande",
  "Manohar Phalke College of Architecture",
  "Solapur Education Society’s College of Architecture",
  "Dayanand College of Architecture",
  "Symbiosis School of Planning, Architecture and Design",
  "Tatyasaheb Kore College of Architecture",
  "Sipna School of Planning and Architecture",
  "School of Architecture and Planning, VU Pune",
  "Dept. of Architecture, NICMAR University",
  "Adsul Architecture College",
  "Dept. of Architecture, NEHU Shillong",
  "Dept. of Architecture, MANIT Bhopal",
  "Dept. of Architecture, MITS Gwalior",
  "I.P.S. Academy’s School of Architecture",
  "Hitkarini College of Architecture & Town Planning",
  "Amity School of Architecture & Planning, Gwalior",
  "School of Planning & Architecture, Bhopal",
  "Faculty of Architecture, RKDF University",
  "Shri Vaishnav Institute of Architecture",
  "Institute of Architecture, Sage University",
  "School of Architecture, RGPV Bhopal",
  "School of Design, SSSUTMS",
  "School of Architecture, VIT Bhopal University",
  "Jagran School of Architecture",
  "Dept. of Planning and Architecture, Mizoram University",
  "Faculty of Architecture and Design, OUTR",
  "Piloo-Mody College of Architecture",
  "School of Architecture and Planning, KIIT",
  "SGI School of Architecture",
  "Dept. of Architecture, NIT Rourkela",
  "Faculty of Architecture, Sri Sri University",
  "Dept. of Architecture, VSSUT Sambalpur",
  "Faculty of Physical Planning & Architecture, GNDU",
  "Giani Zail Singh School of Architecture & Planning",
  "Indo Global College of Architecture",
  "Chitkara School of Planning and Architecture",
  "College of Architecture, I.E.T. Bhaddal",
  "Lovely School of Architecture and Design",
  "RIMT College of Architecture",
  "University Institute of Architecture, Mohali",
  "Dept. of Architecture, IKGPTU Mohali",
  "CT Institute of Architecture and Planning",
  "School of Architecture, SBSSTC Firozpur",
  "GNDEC School of Architecture",
  "Soldier College of Architecture",
  "Amity School of Architecture and Planning, Mohali",
  "School of Architecture, SMVEC Puducherry",
  "Dept. of Architecture and Planning, MNIT Jaipur",
  "Dept. of Architecture, MBM University",
  "Aayojan School of Architecture, Jaipur",
  "Amity School of Architecture and Planning, Jaipur",
  "School of Architecture, Apex University",
  "St. Wilfred’s Institute of Architecture, Ajmer",
  "School of Architecture and Design, Manipal Univ. Jaipur",
  "Faculty of Planning & Architecture, Poornima Univ.",
  "Faculty of Architecture & Planning, VGU Jaipur",
  "School of Architecture, Banasthali Vidyapith",
  "College of Architecture, MLSU Udaipur",
  "Biyani Institute of Architecture and Design",
  "School of Architecture, RIET Jaipur",
  "School of Architecture, Jai Minesh Adivasi Univ.",
  "School of Architecture & Planning, Anna University",
  "Faculty of Architecture, NIT Tiruchirappalli",
  "School of Architecture, Adhiyamaan College of Eng.",
  "School of Arch. & Interior Design, SRM Institute",
  "School of Architecture, Bharath Institute",
  "School of Planning, Arch. and Design Excellence",
  "School of Architecture, MSEC Kilakarai",
  "School of Building and Environment, Sathyabama Univ.",
  "School of Architecture, Thiagarajar College of Eng.",
  "School of Architecture and Planning, Periyar Maniammai",
  "MEASI Academy of Architecture",
  "Tamilnadu School of Architecture",
  "McGans Ooty School of Architecture",
  "School of Architecture, Meenakshi College of Eng.",
  "Faculty of Architecture, Karpagam Academy",
  "R.V.S. School of Architecture, Dindigul",
  "Dept. of Architecture, EXCEL Engineering College",
  "School of Architecture, Sri Sai Ranganathan Eng. College",
  "School of Environment Architecture and Design, SRM",
  "Crescent School of Architecture",
  "Mohamed Sathak A.J. Academy of Architecture",
  "C.A.R.E. School of Architecture",
  "MARG Institute of Design and Architecture",
  "Rajalakshmi School of Architecture",
  "Aalim Muhammed Salegh Academy of Architecture",
  "RVS-Padmavathy School of Architecture",
  "Prime College of Architecture and Planning",
  "Faculty of Architecture, Dr. M.G.R. University",
  "Sasi Creative School of Architecture",
  "St. Peters School of Architecture",
  "School of Arch., St. Peters College of Eng. and Tech.",
  "School of Architecture, CIET Coimbatore",
  "Sigma College of Architecture",
  "Kalasalingam School of Architecture",
  "Misrimal Navajee Munoth Jain School of Architecture",
  "Park Institute of Architecture",
  "Dept. of Architecture, Kongu Engineering College",
  "Arul Tharum VPMM College of Architecture",
  "School of Architecture, VIT University, Vellore",
  "San Academy of Architecture",
  "Prime Nest College of Architecture and Planning",
  "Hindusthan School of Architecture",
  "CAAD-Chennai Academy of Architecture and Design",
  "Nehru School of Architecture",
  "Sree Sastha School of Architecture and Planning",
  "Rathinam School of Architecture",
  "Immanuel Arasar College of Architecture",
  "Rathinam School of Architecture & Design at TIPS",
  "Papni School of Architecture",
  "Chettinad School of Architecture",
  "Saveetha College of Architecture and Design",
  "PSG Institute of Architecture and Planning",
  "School of Architecture, Mepco Schlenk Eng. College",
  "Dhanalakshmi Srinivasan University School of Arch.",
  "Surya School of Architecture",
  "Amrita School of Architecture",
  "Dept. of Architecture, Kingston Engineering College",
  "School of Planning and Architecture, JNTU Hyderabad",
  "School of Architecture, CSI Institute of Tech.",
  "Sri Venkateswara College of Architecture",
  "Vaishnavi School of Architecture and Planning",
  "Deccan School of Planning and Architecture",
  "School of Planning and Architecture, JNIAS",
  "J.B.R. Architecture College",
  "Aurora-S Design Academy",
  "Aurora-s Design Institute",
  "Ashoka School of Planning and Architecture",
  "GITAM School of Architecture, Hyderabad",
  "ICFAI School of Architecture",
  "Woxsen School of Architecture and Planning",
  "Dept. of Architecture & Planning, IIT Roorkee",
  "DIT- Faculty of Architecture, DIT University",
  "Dev Bhoomi School of Architecture",
  "Faculty of Architecture, AKTU Lucknow",
  "Faculty of Architecture, AMU Aligarh",
  "School of Architecture & Planning, Apeejay Institute",
  "School of Architecture & Planning, BBD University",
  "Faculty of Architecture, Integral University",
  "Amity School of Architecture & Planning, Noida",
  "Amity School of Architecture & Planning, Dubai",
  "Amity School of Architecture & Design, Lucknow",
  "School of Architecture, SDGI Global University",
  "Institute of Architecture, Bundelkhand University",
  "College of Architecture, MET Moradabad",
  "ITM School of Architecture & Town Planning",
  "Sharda School of Design, Architecture & Planning",
  "School of Architecture, Delhi Technical Campus",
  "Shri Ram School of Architecture",
  "Purvanchal Institute of Architecture & Design",
  "Sanskar College of Architecture & Planning",
  "School of Architecture, Gautam Buddha University",
  "Axis Institute of Architecture",
  "Dept. of Architecture, Dayalbagh Educational Institute",
  "Dept. of Architecture, Planning and Design, IIT BHU",
  "Dept. of Architecture, IIEST Shibpur",
  "Faculty of Architecture, IIT Kharagpur",
  "Faculty of Architecture, Jadavpur University",
  "Rani Rashmoni School of Architecture",
  "Om Dayal School of Architecture",
  "Techno India University, School of Architecture",
  "Amity School of Architecture and Planning, Kolkata",
  "Sister Nivedita University",
];


export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [institution, setInstitution] = useState('');
  const [department, setDepartment] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const { signup } = useAuth();
  const { toast } = useToast();
  
  const [popoverOpen, setPopoverOpen] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!name || !email || !password || !confirmPassword || !institution || !department) {
      toast({
        title: 'Signup Error',
        description: 'Please fill out all fields.',
        variant: 'destructive',
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: 'Signup Error',
        description: 'Passwords do not match.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsLoading(true);
    try {
      await signup({ 
          name, 
          email, 
          institution, 
          department,
          password,
      });
    } catch (error) {
      toast({
        title: 'Signup Failed',
        description:
          (error as Error).message ||
          'An unexpected error occurred. Please try again.',
        variant: 'destructive',
      });
      setIsLoading(false);
    }
  };
  
  const togglePasswordVisibility = () => setShowPassword(!showPassword);
  const toggleConfirmPasswordVisibility = () => setShowConfirmPassword(!showConfirmPassword);


  return (
      <Card
        className={cn(
          'w-full max-w-2xl shadow-xl transition-all duration-300 ease-in-out',
          isLoading ? 'scale-[1.02] opacity-80' : 'scale-100 opacity-100'
        )}
      >
        <CardHeader className="text-center">
            <div className="flex justify-center items-center gap-2">
                 <Image src="/images/Main_Logo.svg" alt="ESITA Logo" width={40} height={40} />
                <CardTitle className="text-3xl font-headline text-primary">
                    Create Account
                </CardTitle>
            </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
             <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pr-10"
                />
                 <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute inset-y-0 right-0 h-full px-3 text-muted-foreground hover:bg-transparent"
                    onClick={togglePasswordVisibility}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                    {showPassword ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="pr-10"
                />
                 <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute inset-y-0 right-0 h-full px-3 text-muted-foreground hover:bg-transparent"
                    onClick={toggleConfirmPasswordVisibility}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                    {showConfirmPassword ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="institution">Institution</Label>
               <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={popoverOpen}
                    className="w-full justify-between"
                  >
                    {institution
                      ? institutions.find((inst) => inst === institution)
                      : "Select an institution..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" style={{ minWidth: 'var(--radix-popover-trigger-width)' }}>
                  <Command>
                    <CommandInput placeholder="Search institution..." />
                    <CommandEmpty>No institution found.</CommandEmpty>
                    <CommandList>
                        <CommandGroup>
                        {institutions.map((inst) => (
                            <CommandItem
                            key={inst}
                            value={inst}
                            onSelect={(currentValue) => {
                                setInstitution(currentValue === institution ? "" : currentValue)
                                setPopoverOpen(false)
                            }}
                            >
                            <Check
                                className={cn(
                                "mr-2 h-4 w-4",
                                institution === inst ? "opacity-100" : "opacity-0"
                                )}
                            />
                            {inst}
                            </CommandItem>
                        ))}
                        </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
              />
            </div>
            <Button
              type="submit"
              className="w-full !mt-6 md:col-span-2"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="mr-2 h-4 w-4" />
              )}
              Sign Up
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col items-center justify-center text-sm">
          <p>Already have an account?</p>
          <Button variant="link" asChild>
            <Link href="/login">Log in</Link>
          </Button>
        </CardFooter>
      </Card>
  );
}
