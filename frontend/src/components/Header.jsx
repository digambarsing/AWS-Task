import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Settings, Bell, User } from 'lucide-react';

export default function Header() {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <header className="bg-secondary border-b border-muted/20 px-6 py-4 flex items-center justify-between">
      
      <div className="flex items-center gap-8">
        <h1 className="text-2xl font-bold gradient-text">AWS Billing</h1>

        <nav className="hidden md:flex gap-6 text-foreground/70">
          <Link to="/" className="hover:text-primary transition">Dashboard</Link>
          {/* <Link to="/accounts" className="hover:text-primary transition">Accounts</Link> */}
          <Link to="/reports" className="hover:text-primary transition">Reports</Link>
          {/* <Link to="/settings" className="hover:text-primary transition">Settings</Link> */}
        </nav>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 text-muted hover:text-primary transition">
          <Bell size={20} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-danger rounded-full"></span>
        </button>

        <div className="relative">
        {/* MERIDIAN FINOPS COMPACT HEADER */}
<button
  onClick={() => setShowMenu(!showMenu)}
  className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-slate-800/60 transition border border-slate-800"
>

  {/* LOGO */}
  <div className="w-7 h-7 rounded bg-white flex items-center justify-center overflow-hidden">
    <img
      src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAOEAAADhCAMAAAAJbSJIAAAAdVBMVEX///8AAAD29vbw8PDn5+fk5OTc3Ny5ubkEBAR/f3/5+fnq6ur8/Pz09PSysrK8vLxfX18+Pj7CwsIlJSVWVlaamprJycl2dnanp6cpKSmNjY0VFRXW1tadnZ1DQ0NPT08xMTGJiYlra2s3NzcRERFcXFxTU1N/qWc9AAADqklEQVR4nO3c2XKqQBRGYbbGIWqMShQ1iVNy8v6PeGgkUaCVqdFua32XluziLxl61PMAAAAAAAAAAAAAAAAAAAAAAAAAAACAlOVro+Vny0bLF7KaPDVWuzNZNVa7uI7IftBI5cFepNtI5ZLWIjJuoO44rLtuoG55o1V4KtMPw1U/pmHV1chw1YoWohyGBksOD1HNhcGSNYy8QPpi9JJaR/kkMFawrsHxhOS9Z6Rc7z2u1zJSzohefEqyrX87djdhneiaaPZNW87vj6iurJdalVrBqVQz76BqWnLms3qd0ed5IYsu0vOE4fXlzyqWmfniQMLIW5WmSOctVcXehOox8Vz2dmw9S5q9CY/KdQqWmgq2J5Sv4i2SxZeugN0J++pSnRRryA0n8QvQqYSxdf47rbW+dLATCeU7r181/hb9L+hKQpHNtYbcx+bKka4kDPtV7QuHtQ9Xj3Mnochc15MdzXOOcimh+Nl+Vc/PO8ihhOpBsk025Lo/l54vTiY8Ck63YzvI/7qDCU8NOV0T7TESyk71qxa7gt92MWHYr1qk+0iPlrAMEt4SCQvQvBxtTpj3Li/G5oQivWnJONNe5iO7Ew6jybHixt7QsYRPxwnOgvataKbVtYSe9zSJB2yu+9eJvuxiwrCFtsrNt4pHyB1NmN/K/htWdTah95IdzD45Gxp3N2HY291eyJfoFbuc0PNedSMWfnIG1O2EfzPzZ9Kz/q4nfMk9f9cTtjPfSA+ikvC+SEhChYT3RUISKiS8LxKSUCHhfWX7RiQskrDeamOzuo0ktGK/TGzfSEI7NsxEsidnJGGmyN0MNUsPjCTcmdyGU0O0urCRhPI9tmDjk9r0pJl8MZMwVHXdv0ED7ai9oYTPdrwTO5OGEh6n3aywyIzaG0joW7I3L5aeRKuf0IItzknRJNrpkVMjYV+VseQGTFJLRg39hpV2Fd3C2c6sOgkr7wy7hfnvpVojYY3dfbfwu/q3csIg/bl9ol2uVRNubL0Bk9RO5UoJfZt2/l41mku6NZKfsKPflWGrTvr88xO27WmiVZJdl2f/E6Wc7NpKM/9OYI/0HrW+bO99SmbpVrdZ/mYvR79LbX7v0zKlu9SuiA4bd9OlGy/4PEP94kTVfA2sGS+sKdGvOvl5jF/waLbKjMjtbO4jVZF+2DjVRCsmsavSgT5SFapfFV2q20e6AZOif4Ay9G9Slgr7VQ94AybZ9OdPAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+o/WSUmFWNOuA8AAAAASUVORK5CYII="
      alt="Meridian"
      className="w-full h-full object-cover scale-110"
    />
  </div>

  {/* TEXT */}
  <div className="flex flex-col leading-none">
    <span className="text-sm font-semibold text-white">
      Meridian FinOps
    </span>
    <span className="text-[10px] text-slate-400">
      AWS Billing Intelligence
    </span>
  </div>
</button>

          {showMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-secondary border border-muted/20 rounded-lg shadow-xl z-50">
              <button className="w-full text-left px-4 py-2 hover:bg-primary/10 transition flex items-center gap-2 text-foreground">
                <Settings size={16} /> Settings
              </button>
            </div>
          )}
        </div>
      </div>

    </header>
  );
}