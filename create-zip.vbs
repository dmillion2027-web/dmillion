Set objArgs = WScript.Arguments
intOption = 2

Dim fso, objFile, strZipFile, strSourcePath

Set fso = CreateObject("Scripting.FileSystemObject")
strSourcePath = CreateObject("WScript.Shell").CurrentDirectory & "\dist"
strZipFile = CreateObject("WScript.Shell").CurrentDirectory & "\dist.zip"

If NOT fso.FolderExists(strSourcePath) Then
    WScript.Echo "Error: dist folder not found at " & strSourcePath
    WScript.Quit(1)
End If

' Delete existing zip if it exists
If fso.FileExists(strZipFile) Then
    fso.DeleteFile strZipFile
    WScript.Echo "Deleted old dist.zip"
End If

' Create new zip file
Set objZipFile = fso.CreateTextFile(strZipFile, True)
objZipFile.Write "PK" & Chr(5) & Chr(6) & String(18, vbNullChar)
objZipFile.Close

' Create shell object for compression
Set objShell = CreateObject("Shell.Application")
Set objSource = objShell.NameSpace(strSourcePath)
Set objTarget = objShell.NameSpace(strZipFile)

WScript.Echo "Creating archive..."
objTarget.CopyHere objSource.Items(), intOption

' Wait for compression to complete
WScript.Sleep 2000

' Check file size
Set objZip = fso.GetFile(strZipFile)
WScript.Echo "✓ dist.zip created successfully!"
WScript.Echo "File size: " & FormatNumber(objZip.Size / 1024 / 1024, 2) & " MB"
