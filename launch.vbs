Set WshShell = CreateObject("WScript.Shell")

' 1. Check if port 5178 is already listening
Set oExec = WshShell.Exec("cmd /c netstat -ano | findstr :5178")
sOutput = oExec.StdOut.ReadAll

If InStr(sOutput, "5178") = 0 Then
    ' 2. Start Vite server silently in background (0 = hidden window, False = non-blocking)
    WshShell.Run "cmd /c cd /d C:\Users\tamil\.gemini\antigravity\scratch\exam-prep-platform\frontend && npm run dev", 0, False
    WScript.Sleep 3000
End If

' 3. Open browser directly
WshShell.Run "http://localhost:5178/"
