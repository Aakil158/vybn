import { Metadata } from 'next'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export const metadata: Metadata = {
  title: 'Size Guide | VYBN',
  description: 'Find your perfect fit with our comprehensive size guide.',
}

export default function SizeGuidePage() {
  return (
    <div className="container mx-auto py-10 px-4 md:px-6 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-4">Size Guide</h1>
        <p className="text-lg text-muted-foreground">
          Find your perfect fit. Our sizes are designed for a standard fit unless described as oversized.
        </p>
      </div>

      <div className="space-y-12">
        {/* Men's Section */}
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold border-b pb-2">Men's Tops (T-Shirts, Hoodies, Sweatshirts)</h2>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">Size</TableHead>
                  <TableHead>Chest (inches)</TableHead>
                  <TableHead>Length (inches)</TableHead>
                  <TableHead>Shoulder (inches)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                    <TableCell className="font-medium">S</TableCell>
                    <TableCell>38 - 40</TableCell>
                    <TableCell>27</TableCell>
                    <TableCell>17</TableCell>
                </TableRow>
                <TableRow>
                    <TableCell className="font-medium">M</TableCell>
                    <TableCell>40 - 42</TableCell>
                    <TableCell>28</TableCell>
                    <TableCell>18</TableCell>
                </TableRow>
                <TableRow>
                    <TableCell className="font-medium">L</TableCell>
                    <TableCell>42 - 44</TableCell>
                    <TableCell>29</TableCell>
                    <TableCell>19</TableCell>
                </TableRow>
                <TableRow>
                    <TableCell className="font-medium">XL</TableCell>
                    <TableCell>44 - 46</TableCell>
                    <TableCell>30</TableCell>
                    <TableCell>20</TableCell>
                </TableRow>
                <TableRow>
                    <TableCell className="font-medium">XXL</TableCell>
                    <TableCell>46 - 48</TableCell>
                    <TableCell>31</TableCell>
                    <TableCell>21</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
          <p className="text-sm text-muted-foreground italic">
            * For Oversized fits, the chest measurement will be wider than standard. We recommend sticking to your usual size for the intended oversized look.
          </p>
        </div>

        {/* Women's Section */}
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold border-b pb-2">Women's Tops</h2>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">Size</TableHead>
                  <TableHead>Bust (inches)</TableHead>
                  <TableHead>Waist (inches)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                    <TableCell className="font-medium">XS</TableCell>
                    <TableCell>30 - 32</TableCell>
                    <TableCell>24 - 26</TableCell>
                </TableRow>
                <TableRow>
                    <TableCell className="font-medium">S</TableCell>
                    <TableCell>32 - 34</TableCell>
                    <TableCell>26 - 28</TableCell>
                </TableRow>
                <TableRow>
                    <TableCell className="font-medium">M</TableCell>
                    <TableCell>34 - 36</TableCell>
                    <TableCell>28 - 30</TableCell>
                </TableRow>
                <TableRow>
                    <TableCell className="font-medium">L</TableCell>
                    <TableCell>36 - 38</TableCell>
                    <TableCell>30 - 32</TableCell>
                </TableRow>
                <TableRow>
                    <TableCell className="font-medium">XL</TableCell>
                    <TableCell>38 - 40</TableCell>
                    <TableCell>32 - 34</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  )
}
